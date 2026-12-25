import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { allowedOrigins, env } from './config/env.js';
import { getDatabaseStatus } from './config/db.js';
import { globalApiLimiter } from './middlewares/rateLimit.js';
import { sanitizeNoSql } from './middlewares/sanitize.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import publicRoutes from './routes/publicRoutes.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { getRobotsTxt, getSitemapXml } from './controllers/seoController.js';
import { LOCAL_UPLOAD_DIR } from './services/mediaService.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        const normalized = origin.replace(/\/$/, '');
        if (
          allowedOrigins.includes(normalized) ||
          (env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(normalized))
        ) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origine CORS non autorisée : ${origin}`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(sanitizeNoSql);

  // Serve locally uploaded files when Cloudinary isn't configured
  app.use(
    '/uploads',
    express.static(LOCAL_UPLOAD_DIR, {
      maxAge: '7d',
      immutable: true,
    }),
  );

  // SEO endpoints
  app.get('/sitemap.xml', getSitemapXml);
  app.get('/robots.txt', getRobotsTxt);

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    const dbStatus = getDatabaseStatus();
    const isHealthy = dbStatus === 'connected';
    res.status(isHealthy ? 200 : 503).json({
      success: isHealthy,
      status: isHealthy ? 'ok' : 'degraded',
      service: 'fayomi-portfolio-api',
      version: '1.0.0',
      database: dbStatus,
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', globalApiLimiter);

  // Routes
  app.use('/api/admin/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', publicRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
