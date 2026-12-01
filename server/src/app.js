import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiters.js';
import { requireAuth, requireRole } from './middleware/auth.js';
import authRoutes from './routes/auth.routes.js';
import materialRoutes from './routes/material.routes.js';
import adminRoutes from './routes/admin.routes.js';
import selectionRoutes from './routes/selection.routes.js';
import supplierRoutes from './routes/supplier.routes.js';
import productRoutes from './routes/product.routes.js';

const app = express();

// Behind Render's proxy the real client IP is in a forwarded header; the rate limiter needs it
if (env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use('/api', apiLimiter);

// Tokens and personal data must never be stored in a browser or proxy cache
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: { status: 'ok', service: 'biomat-server', time: new Date().toISOString() },
  });
});

// Admin-only since Milestone 2: the ML link status is internal information
app.get('/api/health/ml', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const response = await fetch(`${env.ML_SERVICE_URL}/internal/ping`, {
      headers: { 'x-internal-key': env.ML_INTERNAL_KEY },
      signal: AbortSignal.timeout(3000),
    });
    res.json({ success: true, data: { mlService: response.ok ? 'up' : 'rejected' } });
  } catch {
    res.json({ success: true, data: { mlService: 'down' } });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/selections', selectionRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/products', productRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
