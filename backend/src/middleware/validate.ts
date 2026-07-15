import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

/** Validates req.body against a zod schema; returns 400 with details on failure. */
export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: 'Validation failed', details: result.error.flatten() });
    }
    req.body = result.data;
    next();
  };
}
