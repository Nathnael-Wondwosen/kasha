import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import { errorHandler } from './middleware/errorHandler.js';
import { httpError } from './utils/httpError.js';

/**
 * The Express application, without a listening socket. Used by the local
 * server (src/index.js) and by the Vercel function (api/index.mjs).
 */
const app = express();

app.set('trust proxy', env.trustProxy);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan(env.isProduction ? 'combined' : 'dev'));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'kasha-agro-export-api', timestamp: new Date().toISOString() });
});

// Serverless instances start cold, so make sure the (cached) connection is
// ready before any route touches the database.
app.use('/api', async (_req, _res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    console.error('[db] Connection failed:', err);
    next(httpError(503, 'Service temporarily unavailable. Please try again shortly.'));
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use(errorHandler);

export default app;
