import mongoose from 'mongoose';

const knowledgeArticleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, '📚 Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, '📄 Content is required'],
      trim: true,
      maxlength: [10000, 'Content cannot exceed 10000 characters'],
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    tags: [{ type: String, trim: true }],
    keywords: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

knowledgeArticleSchema.index({ title: 'text', content: 'text', tags: 'text' });

export default mongoose.model('KnowledgeArticle', knowledgeArticleSchema);
