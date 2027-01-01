import { NextFunction, Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';
import { config } from '../config';

export function signToken(admin: { id: number; username: string }): string {
  return jwt.sign({ id: admin.id, username: admin.username }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: '24h',
  });
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }
  try {
    jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
  next();
}
