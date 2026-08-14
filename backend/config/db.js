import mongoose from 'mongoose';

let memoryServer;

const connectDB = async () => {
  let uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/service-desk';
  const useMemory = process.env.USE_MEMORY_DB === 'true';

  if (useMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('service-desk');
    console.log('🧠 Using in-memory MongoDB (no local install needed)');
  }

  try {
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected');
    return uri;
  } catch (error) {
    if (!useMemory) {
      console.warn('⚠️ Local MongoDB unavailable — falling back to in-memory database');
      process.env.USE_MEMORY_DB = 'true';
      return connectDB();
    }
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

export default connectDB;
