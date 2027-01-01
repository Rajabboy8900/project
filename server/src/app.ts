import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config';
import { errorHandler, notFound } from './middleware/errors';
import { adminRouter } from './routes/admin';
import { analyticsRouter } from './routes/analytics';
import { blogsRouter, projectsRouter, skillsRouter } from './routes/content';
import { healthRouter } from './routes/health';
import { contactRouter, messagesRouter } from './routes/messages';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors(config.corsOrigins.length ? { origin: config.corsOrigins } : {}));
  app.use(express.json({ limit: '200kb' }));

  app.use('/api/health', healthRouter);
  app.use('/api/skills', skillsRouter);
  app.use('/api/projects', projectsRouter);
  app.use('/api/blogs', blogsRouter);
  app.use('/api/contact', contactRouter);
  app.use('/api/messages', messagesRouter);
  app.use('/api/analytics', analyticsRouter);
  app.use('/api/admin', adminRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
