import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Agent } from '../models/Agent';
import { Customer } from '../models/Customer';
import { Technician } from '../models/Technician';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { env } from '../config/env';

function buildCookieOptions() {
  return {
    httpOnly: true as const,
    secure: env.cookieSecure,
    sameSite: env.cookieSecure ? ('none' as const) : ('lax' as const),
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

function sanitizeUser(user: any) {
  return {
    id: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

export async function register(req: Request, res: Response) {
  const { name, email, password, role = 'customer', phone, address, avatarUrl } = req.body as any;

  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'Email already in use' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role });

  const userId = (user._id as any as string);
  const common = { user: userId, name, phone, address, avatarUrl };
  if (role === 'agent') await Agent.create(common);
  if (role === 'customer') await Customer.create(common);
  if (role === 'technician') await Technician.create({ ...common, skills: [] });

  const payload = { userId: userId.toString(), role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  res.cookie('refresh_token', refreshToken, buildCookieOptions());
  return res.status(201).json({ accessToken, user: sanitizeUser(user) });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as any;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(401).json({ message: 'Invalid credentials' });

  const payload = { userId: ((user._id as any as string).toString()), role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  res.cookie('refresh_token', refreshToken, buildCookieOptions());
  return res.json({ accessToken, user: sanitizeUser(user) });
}

export async function refresh(req: Request, res: Response) {
  const token = (req.body?.refreshToken as string | undefined) || (req.cookies?.refresh_token as string | undefined);
  if (!token) return res.status(400).json({ message: 'Missing refresh token' });

  try {
    const payload = verifyRefreshToken(token);
    const accessToken = signAccessToken({ userId: payload.userId, role: payload.role });
    const newRefreshToken = signRefreshToken({ userId: payload.userId, role: payload.role });
    res.cookie('refresh_token', newRefreshToken, buildCookieOptions());
    return res.json({ accessToken });
  } catch (_err) {
    return res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
}

export async function me(req: Request, res: Response) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : undefined;
  if (!token) return res.status(401).json({ message: 'Missing token' });

  try {
    const jwt = require('../utils/jwt');
    const payload = jwt.verifyAccessToken(token);
    const user = await User.findById(payload.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ user: sanitizeUser(user) });
  } catch (_err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

export async function validateToken(req: Request, res: Response) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : undefined;
  if (!token) return res.status(200).json({ valid: false });
  try {
    const jwt = require('../utils/jwt');
    const payload = jwt.verifyAccessToken(token);
    return res.json({ valid: true, payload });
  } catch (_err) {
    return res.json({ valid: false });
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie('refresh_token');
  return res.json({ message: 'Logged out' });
}
