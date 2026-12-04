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

const isCrossSiteRequest = (req) => {
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
  if (!origin || !host) return false;
  try {
    return new URL(origin).host !== host;
  } catch {
    return false;
  }
};

/**
 * Compute HttpOnly session cookie attributes cleanly across localhost, Vite proxy,
 * single-service HTTPS hosts (Render/Cloudflare), and split cross-origin deployments.
 */
export const getCookieOptions = (req, maxAgeMs = 12 * 60 * 60 * 1000) => {
  const forwardedProto = (req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const isHttps = req.secure || forwardedProto === 'https';
  const secure = Boolean(isHttps || process.env.COOKIE_SECURE === 'true');

  const envSameSite = (process.env.COOKIE_SAMESITE || '').trim().toLowerCase();
  let sameSite = 'lax';
  if (envSameSite === 'none' || envSameSite === 'strict' || envSameSite === 'lax') {
    sameSite = envSameSite;
  } else if (secure && isCrossSiteRequest(req)) {
    sameSite = 'none';
  }

  return {
    httpOnly: true,
    sameSite,
    secure: sameSite === 'none' ? true : secure,
    path: '/',
    maxAge: maxAgeMs,
  };
};

export const constantTimeEqual = (a = '', b = '') => {
  const hashA = crypto.createHmac('sha256', getJwtSecret()).update(String(a)).digest();
  const hashB = crypto.createHmac('sha256', getJwtSecret()).update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};
