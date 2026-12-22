import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db/client.js';
import { users } from '../db/repo.js';
import { AppError } from '../lib/errors.js';
import { signToken } from '../lib/jwt.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { currentUser, requireAuth } from '../middleware/auth.js';
import { parse } from '../middleware/validate.js';
import { toUser } from '../services/board.service.js';
import type { AuthResponse, MeResponse } from '../types/api.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (_req, _res, next) => next(new AppError(429, 'RATE_LIMITED', 'Too many attempts. Try again in a few minutes.')),
});

const email = z.email('Enter a valid email address').trim().toLowerCase();

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  email,
  password: z.string().min(8, 'Password must be at least 8 characters').max(200),
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

authRouter.post('/register', authLimiter, async (req, res) => {
  const body = parse(registerSchema, req.body);
  if (await users.byEmail(db, body.email)) {
    throw new AppError(409, 'CONFLICT', 'An account with this email already exists.', [
      { path: 'email', message: 'An account with this email already exists.' },
    ]);
  }
  const user = {
    id: randomUUID(),
    name: body.name,
    email: body.email,
    passwordHash: await hashPassword(body.password),
    createdAt: new Date().toISOString(),
  };
  await users.insert(db, user);
  res.status(201).json({ token: signToken(user.id), user: toUser(user) } satisfies AuthResponse);
});

authRouter.post('/login', authLimiter, async (req, res) => {
  const body = parse(loginSchema, req.body);
  const user = await users.byEmail(db, body.email);
  if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
    // Same message for both cases so emails can't be enumerated.
    throw new AppError(401, 'UNAUTHORIZED', 'Incorrect email or password.');
  }
  res.json({ token: signToken(user.id), user: toUser(user) } satisfies AuthResponse);
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: toUser(currentUser(req)) } satisfies MeResponse);
});
