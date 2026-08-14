import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import incidentRoutes from './routes/incidents.js';
import knowledgeRoutes from './routes/knowledge.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { seedDatabase } from './seed/seedData.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🚀 Service Desk API is running',
    aiProvider: process.env.AI_PROVIDER || 'gemini',
  });
});

app.use('/api/incidents', incidentRoutes);
app.use('/api/knowledge', knowledgeRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDB();
  await seedDatabase(false);
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🤖 AI Provider: ${process.env.AI_PROVIDER || 'gemini'}`);
  });
}

start();
