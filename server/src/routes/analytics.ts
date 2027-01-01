import { Router } from 'express';
import { handle } from '../lib/http';
import { prisma } from '../lib/prisma';
import { clickSchema } from '../lib/schemas';
import { parseUserAgent } from '../lib/userAgent';
import { requireAdmin } from '../middleware/auth';
import { analyticsLimiter } from '../middleware/limits';

export const analyticsRouter = Router();

const increment = (field: 'pageViews' | 'telegramClicks' | 'githubClicks' | 'linkedinClicks') =>
  prisma.analytics.upsert({
    where: { id: 1 },
    create: { id: 1, [field]: 1 },
    update: { [field]: { increment: 1 } },
  });

analyticsRouter.post('/view', analyticsLimiter, handle(async (req, res) => {
  const forwarded = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim();
  const userAgent = (req.headers['user-agent'] ?? 'unknown').slice(0, 500);
  await increment('pageViews');
  await prisma.visitorLog.create({
    data: {
      ip: (forwarded || req.socket.remoteAddress || 'unknown').slice(0, 64),
      userAgent,
      ...parseUserAgent(userAgent),
    },
  });
  res.status(201).json({ success: true });
}));

analyticsRouter.post('/click', analyticsLimiter, handle(async (req, res) => {
  const { type } = clickSchema.parse(req.body);
  await increment(`${type}Clicks`);
  res.status(201).json({ success: true });
}));

analyticsRouter.get('/', requireAdmin, handle(async (_req, res) => {
  const stats = await prisma.analytics.findUnique({ where: { id: 1 } });
  res.json(stats ?? { id: 1, pageViews: 0, telegramClicks: 0, githubClicks: 0, linkedinClicks: 0 });
}));

analyticsRouter.get('/logs', requireAdmin, handle(async (_req, res) => {
  res.json(await prisma.visitorLog.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }));
}));
