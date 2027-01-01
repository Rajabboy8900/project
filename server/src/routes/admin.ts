import { Router } from 'express';
import * as bcrypt from 'bcryptjs';
import { handle, HttpError } from '../lib/http';
import { prisma } from '../lib/prisma';
import { loginSchema } from '../lib/schemas';
import { signToken } from '../middleware/auth';
import { loginLimiter } from '../middleware/limits';

export const adminRouter = Router();

// Compared when the user does not exist, so both failures take the same time.
const dummyHash = bcrypt.hashSync('no-such-user', 10);

adminRouter.post('/login', loginLimiter, handle(async (req, res) => {
  const { username, password } = loginSchema.parse(req.body);
  const admin = await prisma.admin.findUnique({ where: { username } });
  const valid = await bcrypt.compare(password, admin?.password ?? dummyHash);
  if (!admin || !valid) throw new HttpError(401, 'Invalid credentials');
  res.json({ success: true, token: signToken(admin) });
}));
