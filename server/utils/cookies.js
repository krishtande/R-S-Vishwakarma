import crypto from 'crypto';
import { getJwtSecret } from './jwtSecret.js';

export const SESSION_COOKIE_NAME = 'rsv_admin_session';

/**
 * Parse Cookie request header without extra runtime dependencies.
 */
export const parseCookies = (cookieHeader = '') => {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
};

/**
 * Derive a deterministic-within-process pepper only needed if computing cookie metadata;
 * JWT itself is signed with `getJwtSecret()`.
 */
export const getCookieOptions = (req, maxAgeMs = 12 * 60 * 60 * 1000) => {
  const forwardedProto = (req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const isHttps = req.secure || forwardedProto === 'https';

  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: Boolean(isHttps || process.env.COOKIE_SECURE === 'true'),
    path: '/',
    maxAge: maxAgeMs,
  };
};

export const constantTimeEqual = (a = '', b = '') => {
  const hashA = crypto.createHmac('sha256', getJwtSecret()).update(String(a)).digest();
  const hashB = crypto.createHmac('sha256', getJwtSecret()).update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};
