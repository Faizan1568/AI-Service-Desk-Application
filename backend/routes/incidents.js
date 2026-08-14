import { Router } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import Incident from '../models/Incident.js';
import KnowledgeArticle from '../models/KnowledgeArticle.js';
import { analyzeIncident, suggestResolution, findSimilarIncidents } from '../services/aiService.js';

const router = Router();

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
};

router.get(
  '/',
  [
    query('status').optional().isIn(['open', 'in_progress', 'resolved', 'closed']).withMessage('Invalid status filter'),
    query('priority').optional().isIn(['low', 'medium', 'high', 'critical']).withMessage('Invalid priority filter'),
    query('search').optional().isString(),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const filter = {};
      if (req.query.status) filter.status = req.query.status;
      if (req.query.priority) filter.priority = req.query.priority;
      if (req.query.search) {
        filter.$text = { $search: req.query.search };
      }

      const incidents = await Incident.find(filter)
        .sort({ createdAt: -1 })
        .populate('aiAnalysis.relatedArticleIds', 'title category');

      res.json({ success: true, count: incidents.length, data: incidents });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/stats', async (req, res, next) => {
  try {
    const [total, open, inProgress, resolved, byPriority] = await Promise.all([
      Incident.countDocuments(),
      Incident.countDocuments({ status: 'open' }),
      Incident.countDocuments({ status: 'in_progress' }),
      Incident.countDocuments({ status: { $in: ['resolved', 'closed'] } }),
      Incident.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    ]);

    res.json({
      success: true,
      data: { total, open, inProgress, resolved, byPriority },
    });
  } catch (error) {
    next(error);
  }
});

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('🔍 Invalid incident ID')],
  handleValidation,
  async (req, res, next) => {
    try {
      const incident = await Incident.findById(req.params.id).populate(
        'aiAnalysis.relatedArticleIds',
        'title content category tags'
      );

      if (!incident) {
        return res.status(404).json({ success: false, message: '🎫 Incident not found' });
      }

      res.json({ success: true, data: incident });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('📝 Title is required').isLength({ max: 200 }),
    body('description').trim().notEmpty().withMessage('📋 Description is required').isLength({ max: 5000 }),
    body('reporter').optional().trim().isLength({ max: 100 }),
    body('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
    body('category').optional().trim().isLength({ max: 50 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const incident = await Incident.create(req.body);
      res.status(201).json({ success: true, message: '✅ Incident created', data: incident });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('🔍 Invalid incident ID'),
    body('title').optional().trim().notEmpty().isLength({ max: 200 }),
    body('description').optional().trim().notEmpty().isLength({ max: 5000 }),
    body('status').optional().isIn(['open', 'in_progress', 'resolved', 'closed']),
    body('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });

      if (!incident) {
        return res.status(404).json({ success: false, message: '🎫 Incident not found' });
      }

      res.json({ success: true, message: '✅ Incident updated', data: incident });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('🔍 Invalid incident ID')],
  handleValidation,
  async (req, res, next) => {
    try {
      const incident = await Incident.findByIdAndDelete(req.params.id);
      if (!incident) {
        return res.status(404).json({ success: false, message: '🎫 Incident not found' });
      }
      res.json({ success: true, message: '🗑️ Incident deleted' });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/:id/analyze',
  [param('id').isMongoId().withMessage('🔍 Invalid incident ID')],
  handleValidation,
  async (req, res, next) => {
    try {
      const incident = await Incident.findById(req.params.id);
      if (!incident) {
        return res.status(404).json({ success: false, message: '🎫 Incident not found' });
      }

      const articles = await KnowledgeArticle.find().limit(20);
      const analysis = await analyzeIncident(incident, articles);

      incident.aiAnalysis = analysis;
      incident.priority = analysis.suggestedPriority;
      incident.category = analysis.suggestedCategory;
      if (analysis.tags?.length) {
        incident.tags = [...new Set([...incident.tags, ...analysis.tags])];
      }
      await incident.save();

      const populated = await Incident.findById(incident._id).populate(
        'aiAnalysis.relatedArticleIds',
        'title content category tags'
      );

      res.json({ success: true, message: '🤖 AI analysis complete', data: populated });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/:id/resolve',
  [
    param('id').isMongoId().withMessage('🔍 Invalid incident ID'),
    body('summary').trim().notEmpty().withMessage('📝 Resolution summary is required'),
    body('steps').optional().isArray(),
    body('resolvedBy').optional().trim(),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const incident = await Incident.findById(req.params.id);
      if (!incident) {
        return res.status(404).json({ success: false, message: '🎫 Incident not found' });
      }

      incident.resolution = {
        summary: req.body.summary,
        steps: req.body.steps || [],
        resolvedBy: req.body.resolvedBy || 'Support Engineer',
        resolvedAt: new Date(),
      };
      incident.status = 'resolved';
      await incident.save();

      res.json({ success: true, message: '🎉 Incident resolved', data: incident });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/:id/suggest-resolution',
  [param('id').isMongoId().withMessage('🔍 Invalid incident ID')],
  handleValidation,
  async (req, res, next) => {
    try {
      const incident = await Incident.findById(req.params.id);
      if (!incident) {
        return res.status(404).json({ success: false, message: '🎫 Incident not found' });
      }

      const relatedIds = incident.aiAnalysis?.relatedArticleIds || [];
      const articles = relatedIds.length
        ? await KnowledgeArticle.find({ _id: { $in: relatedIds } })
        : await KnowledgeArticle.find().limit(5);

      const suggestion = await suggestResolution(incident, articles);
      res.json({ success: true, message: '💡 Resolution suggested', data: suggestion });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  '/:id/similar',
  [param('id').isMongoId().withMessage('🔍 Invalid incident ID')],
  handleValidation,
  async (req, res, next) => {
    try {
      const incident = await Incident.findById(req.params.id);
      if (!incident) {
        return res.status(404).json({ success: false, message: '🎫 Incident not found' });
      }

      const others = await Incident.find({ _id: { $ne: incident._id } }).limit(20);
      const similar = await findSimilarIncidents(incident, others);
      res.json({ success: true, data: similar });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
