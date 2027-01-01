import { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Forwards rejected promises to the error handler (Express 4 does not do this itself). */
export const handle =
  (fn: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

export function parseId(req: Request): number {
  const result = z.coerce.number().int().positive().max(2147483647).safeParse(req.params.id);
  if (!result.success) throw new HttpError(400, 'Invalid id');
  return result.data;
}
