import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const COOKIE_NAME = 'cv_token';

function expirationToMilliseconds(value) {
  const match = /^(\d+)(s|m|h|d)$/i.exec(String(value));

  if (!match) {
    throw new Error('Invalid JWT_EXPIRES_IN format.');
  }

  const units = {
    s: 1000,
    m: 60000,
    h: 3600000,
    d: 86400000,
  };

  return Number(match[1]) * units[match[2].toLowerCase()];
}

export function signToken(user) {
  return jwt.sign({ role: user.role }, env.jwtSecret, {
    subject: user._id.toString(),
    expiresIn: env.jwtExpiresIn,
  });
}

// The token lives in an httpOnly cookie, so page scripts can never read it.
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.cookieSecure,
  path: '/',
};

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: expirationToMilliseconds(env.jwtExpiresIn) });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}
