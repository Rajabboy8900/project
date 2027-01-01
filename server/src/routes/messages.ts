import { Router } from 'express';
import { handle, parseId } from '../lib/http';
import { prisma } from '../lib/prisma';
import { contactSchema } from '../lib/schemas';
import { notifyTelegram } from '../lib/telegram';
import { requireAdmin } from '../middleware/auth';
import { contactLimiter } from '../middleware/limits';

export const contactRouter = Router();

contactRouter.post('/', contactLimiter, handle(async (req, res) => {
  const { name, email, message } = contactSchema.parse(req.body);
  await prisma.message.create({ data: { name, email, message } });
  void notifyTelegram(`📩 Yangi xabar\n\n👤 Ism: ${name}\n📧 Email: ${email}\n\n${message}`);
  res.status(201).json({ success: true });
}));

export const messagesRouter = Router();
messagesRouter.use(requireAdmin);

messagesRouter.get('/', handle(async (_req, res) => {
  res.json(await prisma.message.findMany({ orderBy: { createdAt: 'desc' } }));
}));
messagesRouter.delete('/:id', handle(async (req, res) => {
  await prisma.message.delete({ where: { id: parseId(req) } });
  res.json({ success: true });
}));
