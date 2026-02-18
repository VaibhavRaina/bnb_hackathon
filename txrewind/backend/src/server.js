import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import simulationRoutes from './routes/simulation.js';
import analyticsRoutes from './routes/analytics.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT;
const MONGODB_URI = process.env.MONGODB_URI;
const CORS_ORIGIN = process.env.CORS_ORIGIN;

if (!PORT) {
  throw new Error('Missing required PORT environment variable');
}

app.use(cors({
  origin: CORS_ORIGIN || '*',
  credentials: true
}));

app.use(express.json());

let mongoConnected = false;

if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI)
    .then(() => {
      console.log('MongoDB connected');
      mongoConnected = true;
    })
    .catch(err => {
      console.error('MongoDB connection error:', err);
      console.log('Running in demo mode without database persistence');
    });
} else {
  console.log('MongoDB URI not provided - running in demo mode');
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/simulation', simulationRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
