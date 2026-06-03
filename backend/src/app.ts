import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { logger } from './utils/logger';
import { errorMiddleware, notFound } from './middleware/error.middleware';
import prisma from './lib/prisma';
import profileRoutes from './routes/profile.routes';
import analysisRoutes from './routes/analysis.routes';
import coachRoutes from './routes/coach.routes';
import recommendationRoutes from './routes/recommendation.routes';

// ── Startup validation ────────────────────────────────────────────────────────
function validateEnv() {
  const required = ['DATABASE_URL'];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    logger.error(`Missing required env vars: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY) {
    logger.warn('Neither GEMINI_API_KEY nor GROQ_API_KEY is set — AI coach will be unavailable');
  }
  if (process.env.NODE_ENV === 'production' && !process.env.CORS_ORIGIN) {
    logger.error('CORS_ORIGIN must be set in production');
    process.exit(1);
  }
}

// ── App setup ─────────────────────────────────────────────────────────────────
const app = express();
const PORT = Number(process.env.PORT ?? 4000);

const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:3000';
app.use(cors({
  origin: corsOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
}));
app.use(express.json({ limit: '1mb' }));

// Trust proxy headers when behind nginx/load-balancer
app.set('trust proxy', 1);

// ── Rate limiters ─────────────────────────────────────────────────────────────
const defaultLimiter = rateLimit({
  windowMs: 60_000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please slow down.' },
});

// Expensive endpoints (CF API fetch + DB sync): 10 req/min
const heavyLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many refresh requests, please wait a minute.' },
});

// AI generation: 5 req/min per IP
const aiLimiter = rateLimit({
  windowMs: 60_000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'AI generation limit reached, please wait before retrying.' },
});

app.use('/api', defaultLimiter);

// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/api/health', async (_req: import('express').Request, res: import('express').Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'connected', timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'error', db: 'disconnected' });
  }
});

app.use('/api/profile', heavyLimiter, profileRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/coach', aiLimiter, coachRoutes);
app.use('/api/recommendations', aiLimiter, recommendationRoutes);

app.use(notFound);
app.use(errorMiddleware);

// ── Graceful shutdown ─────────────────────────────────────────────────────────
async function shutdown(signal: string) {
  logger.info(`${signal} received — shutting down gracefully`);
  await prisma.$disconnect();
  process.exit(0);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// ── Boot ──────────────────────────────────────────────────────────────────────
async function start() {
  validateEnv();

  try {
    await prisma.$connect();
    logger.info('Database connected');
  } catch (err) {
    logger.error(`Database connection failed: ${(err as Error).message}`);
    process.exit(1);
  }

  app.listen(PORT, () => {
    logger.info(`Backend running on http://localhost:${PORT} [${process.env.NODE_ENV ?? 'development'}]`);
  });
}

start();

export default app;
