import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { validateBody } from '../middleware/validate';
import * as auth from '../controllers/auth.controller';

const router = Router();

// Stricter limit on auth endpoints to slow down credential stuffing / brute force
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(2).max(60),
  handle: z.string().min(3).max(30).regex(/^[a-z0-9_]+$/)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const resetRequestSchema = z.object({ email: z.string().email() });
const resetSchema = z.object({ token: z.string(), newPassword: z.string().min(8) });

router.post('/register', authLimiter, validateBody(registerSchema), auth.register);
router.post('/login', authLimiter, validateBody(loginSchema), auth.login);
router.post('/refresh', auth.refresh);
router.post('/logout', auth.logout);
router.get('/verify-email/:token', auth.verifyEmail);
router.post('/password-reset/request', authLimiter, validateBody(resetRequestSchema), auth.requestPasswordReset);
router.post('/password-reset/confirm', authLimiter, validateBody(resetSchema), auth.resetPassword);

export default router;
