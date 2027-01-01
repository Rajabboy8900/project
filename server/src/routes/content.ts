import { Router } from 'express';
import { handle, HttpError, parseId } from '../lib/http';
import { prisma } from '../lib/prisma';
import { blogSchema, projectSchema, skillSchema } from '../lib/schemas';
import { requireAdmin } from '../middleware/auth';

export const skillsRouter = Router();

skillsRouter.get('/', handle(async (_req, res) => {
  res.json(await prisma.skill.findMany({ orderBy: { id: 'asc' } }));
}));
skillsRouter.post('/', requireAdmin, handle(async (req, res) => {
  res.status(201).json(await prisma.skill.create({ data: skillSchema.parse(req.body) }));
}));
skillsRouter.put('/:id', requireAdmin, handle(async (req, res) => {
  res.json(await prisma.skill.update({ where: { id: parseId(req) }, data: skillSchema.parse(req.body) }));
}));
skillsRouter.delete('/:id', requireAdmin, handle(async (req, res) => {
  await prisma.skill.delete({ where: { id: parseId(req) } });
  res.json({ success: true });
}));

export const projectsRouter = Router();

projectsRouter.get('/', handle(async (_req, res) => {
  res.json(await prisma.project.findMany({ orderBy: { id: 'asc' } }));
}));
projectsRouter.post('/', requireAdmin, handle(async (req, res) => {
  res.status(201).json(await prisma.project.create({ data: projectSchema.parse(req.body) }));
}));
projectsRouter.put('/:id', requireAdmin, handle(async (req, res) => {
  res.json(await prisma.project.update({ where: { id: parseId(req) }, data: projectSchema.parse(req.body) }));
}));
projectsRouter.delete('/:id', requireAdmin, handle(async (req, res) => {
  await prisma.project.delete({ where: { id: parseId(req) } });
  res.json({ success: true });
}));

export const blogsRouter = Router();

blogsRouter.get('/', handle(async (_req, res) => {
  res.json(await prisma.blogPost.findMany({ orderBy: { createdAt: 'desc' } }));
}));
blogsRouter.get('/:id', handle(async (req, res) => {
  const blog = await prisma.blogPost.findUnique({ where: { id: parseId(req) } });
  if (!blog) throw new HttpError(404, 'Blog post not found');
  res.json(blog);
}));
blogsRouter.post('/', requireAdmin, handle(async (req, res) => {
  res.status(201).json(await prisma.blogPost.create({ data: blogSchema.parse(req.body) }));
}));
blogsRouter.put('/:id', requireAdmin, handle(async (req, res) => {
  res.json(await prisma.blogPost.update({ where: { id: parseId(req) }, data: blogSchema.parse(req.body) }));
}));
blogsRouter.delete('/:id', requireAdmin, handle(async (req, res) => {
  await prisma.blogPost.delete({ where: { id: parseId(req) } });
  res.json({ success: true });
}));
