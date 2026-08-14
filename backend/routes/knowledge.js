import { Router } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import KnowledgeArticle from '../models/KnowledgeArticle.js';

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
  [query('search').optional().isString(), query('category').optional().isString()],
  handleValidation,
  async (req, res, next) => {
    try {
      const filter = {};
      if (req.query.category) filter.category = req.query.category;
      if (req.query.search) filter.$text = { $search: req.query.search };

      const articles = await KnowledgeArticle.find(filter).sort({ createdAt: -1 });
      res.json({ success: true, count: articles.length, data: articles });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('🔍 Invalid article ID')],
  handleValidation,
  async (req, res, next) => {
    try {
      const article = await KnowledgeArticle.findById(req.params.id);
      if (!article) {
        return res.status(404).json({ success: false, message: '📚 Article not found' });
      }
      res.json({ success: true, data: article });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('📚 Title is required').isLength({ max: 200 }),
    body('content').trim().notEmpty().withMessage('📄 Content is required').isLength({ max: 10000 }),
    body('category').optional().trim().isLength({ max: 50 }),
    body('tags').optional().isArray(),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const article = await KnowledgeArticle.create(req.body);
      res.status(201).json({ success: true, message: '✅ Article created', data: article });
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('🔍 Invalid article ID'),
    body('title').optional().trim().notEmpty().isLength({ max: 200 }),
    body('content').optional().trim().notEmpty().isLength({ max: 10000 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const article = await KnowledgeArticle.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!article) {
        return res.status(404).json({ success: false, message: '📚 Article not found' });
      }
      res.json({ success: true, message: '✅ Article updated', data: article });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('🔍 Invalid article ID')],
  handleValidation,
  async (req, res, next) => {
    try {
      const article = await KnowledgeArticle.findByIdAndDelete(req.params.id);
      if (!article) {
        return res.status(404).json({ success: false, message: '📚 Article not found' });
      }
      res.json({ success: true, message: '🗑️ Article deleted' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
