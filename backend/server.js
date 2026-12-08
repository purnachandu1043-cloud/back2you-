import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import lostReportRoutes from './routes/lostReportRoutes.js';
import foundReportRoutes from './routes/foundReportRoutes.js';
import matchRoutes from './routes/matchRoutes.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB before handling API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection error:', error.message);
    res.status(500).json({
      message: 'Database connection failed',
    });
  }
});

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Back2You backend is running',
  });
});

app.get('/api', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Back2You API is running',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/lost', lostReportRoutes);
app.use('/api/found', foundReportRoutes);
app.use('/api/matches', matchRoutes);

// Start local HTTP server only when executed directly outside Vercel serverless
const isMainModule =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule && !process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error(`Server startup error: ${error.message}`);
      process.exit(1);
    });
}

export default app;
