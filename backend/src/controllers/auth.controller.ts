import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../lib/prisma';

const ACCESS_TTL = process.env.ACCESS_TOKEN_TTL || '15m';
const REFRESH_TTL = process.env.REFRESH_TOKEN_TTL || '30d';

function signTokens(userId: string, role: string) {
  const accessToken = jwt.sign({ sub: userId, role }, process.env.JWT_ACCESS_SECRET!, { expiresIn: ACCESS_TTL } as jwt.SignOptions);
  const refreshToken = jwt.sign({ sub: userId }, process.env.JWT_REFRESH_SECRET!, { expiresIn: REFRESH_TTL } as jwt.SignOptions);
  return { accessToken, refreshToken };
}

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('access_token', accessToken, { httpOnly: true, secure: isProd, sameSite: 'lax', maxAge: 15 * 60 * 1000 });
  res.cookie('refresh_token', refreshToken, { httpOnly: true, secure: isProd, sameSite: 'lax', path: '/api/auth/refresh', maxAge: 30 * 24 * 60 * 60 * 1000 });
}

export async function register(req: Request, res: Response) {
  const { email, password, displayName, handle } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: 'An account with this email already exists' });

  const passwordHash = await bcrypt.hash(password, 12);
  const emailVerifyToken = crypto.randomBytes(32).toString('hex');

  const user = await prisma.user.create({
    data: { email, passwordHash, displayName, handle, emailVerifyToken }
  });

  // TODO: send verification email via nodemailer using emailVerifyToken
  // await sendVerificationEmail(user.email, emailVerifyToken);

  const { accessToken, refreshToken } = signTokens(user.id, user.role);
  setAuthCookies(res, accessToken, refreshToken);

  res.status(201).json({ id: user.id, email: user.email, displayName: user.displayName, role: user.role });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

  const { accessToken, refreshToken } = signTokens(user.id, user.role);
  setAuthCookies(res, accessToken, refreshToken);

  res.json({ id: user.id, email: user.email, displayName: user.displayName, role: user.role });
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.refresh_token;
  if (!token) return res.status(401).json({ error: 'No refresh token' });

  try {
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as { sub: string };
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) return res.status(401).json({ error: 'User not found' });

    const { accessToken, refreshToken } = signTokens(user.id, user.role);
    setAuthCookies(res, accessToken, refreshToken);
    res.json({ ok: true });
  } catch {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie('access_token');
  res.clearCookie('refresh_token', { path: '/api/auth/refresh' });
  res.json({ ok: true });
}

export async function verifyEmail(req: Request, res: Response) {
  const { token } = req.params;
  const user = await prisma.user.findFirst({ where: { emailVerifyToken: token } });
  if (!user) return res.status(400).json({ error: 'Invalid or expired verification link' });

  await prisma.user.update({ where: { id: user.id }, data: { emailVerified: true, emailVerifyToken: null } });
  res.json({ ok: true });
}

export async function requestPasswordReset(req: Request, res: Response) {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  // Always return 200 to avoid leaking which emails are registered
  if (!user) return res.json({ ok: true });

  const resetToken = crypto.randomBytes(32).toString('hex');
  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken, resetTokenExpiry: new Date(Date.now() + 60 * 60 * 1000) }
  });

  // TODO: await sendPasswordResetEmail(user.email, resetToken);
  res.json({ ok: true });
}

export async function resetPassword(req: Request, res: Response) {
  const { token, newPassword } = req.body;
  const user = await prisma.user.findFirst({
    where: { resetToken: token, resetTokenExpiry: { gt: new Date() } }
  });
  if (!user) return res.status(400).json({ error: 'Invalid or expired reset link' });

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, resetToken: null, resetTokenExpiry: null }
  });

  res.json({ ok: true });
}
