import { z } from 'zod';

const text = (max: number) => z.string().trim().min(1).max(max);

/** Only http(s) links or site-relative paths, so a stored link can never run script. */
const link = z
  .string()
  .trim()
  .max(2000)
  .refine((v) => v === '' || v === '#' || /^https?:\/\//i.test(v) || /^\/(?!\/)/.test(v), {
    message: 'Must be an http(s) URL or a path starting with /',
  });

export const contactSchema = z.object({
  name: text(100),
  email: z.string().trim().email().max(200),
  message: text(5000),
});

export const loginSchema = z.object({
  username: text(100),
  password: z.string().min(1).max(200),
});

export const clickSchema = z.object({ type: z.enum(['telegram', 'github', 'linkedin']) });

export const skillSchema = z.object({ name: text(100), category: text(50) });

export const projectSchema = z.object({
  title: text(200),
  description: text(2000),
  longDescription: z.string().trim().max(10000).nullish(),
  tags: text(500),
  link: link.nullish().transform((v) => v || '#'),
  githubLink: link.nullish(),
  imageUrl: link.nullish(),
});

export const blogSchema = z.object({
  title: text(200),
  summary: text(1000),
  content: text(100000),
  category: text(50),
  readTime: z.coerce.number().int().min(1).max(120).default(3),
});
