import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import env from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.routes.js';
import roomsRoutes from './routes/rooms.routes.js';
import bookingsRoutes from './routes/bookings.routes.js';
import posRoutes from './routes/pos.routes.js';
import kotRoutes from './routes/kot.routes.js';
import publicRoutes from './routes/public.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import operationsRoutes from './routes/operations.routes.js';
import financeRoutes from './routes/finance.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import mlRoutes from './routes/ml.routes.js';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    })
  );
  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'pench-hotelerp-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/rooms', roomsRoutes);
  app.use('/api/bookings', bookingsRoutes);
  app.use('/api/pos', posRoutes);
  app.use('/api/kot', kotRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/inventory', inventoryRoutes);
  app.use('/api/operations', operationsRoutes);
  app.use('/api/finance', financeRoutes);
  app.use('/api/ml', mlRoutes);
  app.use('/api', settingsRoutes);

  app.use('/api/*', (req, res) => {
    res.status(404).json({
      success: false,
      error: `API route not found: ${req.method} ${req.originalUrl}`,
    });
  });

  app.use(errorHandler);
  return app;
}

export default createApp;
