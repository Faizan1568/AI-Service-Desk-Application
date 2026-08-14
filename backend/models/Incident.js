import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, '📝 Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, '📋 Description is required'],
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'in_progress', 'resolved', 'closed'],
        message: 'Invalid status',
      },
      default: 'open',
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high', 'critical'],
        message: 'Invalid priority',
      },
      default: 'medium',
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    reporter: {
      type: String,
      trim: true,
      default: 'Anonymous User',
    },
    tags: [{ type: String, trim: true }],
    aiAnalysis: {
      summary: String,
      suggestedPriority: String,
      suggestedCategory: String,
      investigationSteps: [String],
      rootCauseHypothesis: String,
      recommendedActions: [String],
      relatedArticleIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'KnowledgeArticle' }],
      analyzedAt: Date,
      provider: String,
    },
    resolution: {
      summary: String,
      steps: [String],
      resolvedBy: String,
      resolvedAt: Date,
    },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, priority: 1, createdAt: -1 });
incidentSchema.index({ title: 'text', description: 'text' });

export default mongoose.model('Incident', incidentSchema);
