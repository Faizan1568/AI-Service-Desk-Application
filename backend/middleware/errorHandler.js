export const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: '🔍 Invalid ID format' });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || '⚠️ Internal server error',
  });
};

export const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `🚫 Route ${req.originalUrl} not found` });
};
