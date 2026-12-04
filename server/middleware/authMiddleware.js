import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../utils/jwtSecret.js';
import { JWT_ISSUER } from '../utils/generateToken.js';
import { parseCookies, SESSION_COOKIE_NAME } from '../utils/cookies.js';
import { findAdminById, findAdminByGoogleEmail, sanitizePublicAdminAccount } from '../utils/adminAuthStore.js';

export const extractTokenFromRequest = (req) => {
  const cookies = parseCookies(req.headers.cookie || '');
  if (cookies[SESSION_COOKIE_NAME]) {
    return cookies[SESSION_COOKIE_NAME];
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer && bearer !== 'null' && bearer !== 'undefined') {
      return bearer;
    }
  }

  return null;
};

export const verifyAdminTokenPayload = async (token) => {
  if (!token) return null;

  const decoded = jwt.verify(token, getJwtSecret(), {
    issuer: JWT_ISSUER,
    algorithms: ['HS256'],
  });

  if (!decoded || decoded.type !== 'admin_session' || decoded.role !== 'admin') {
    return null;
  }

  let account = await findAdminById(decoded.id);
  if (!account && decoded.email && String(decoded.id).startsWith('google_')) {
    account = await findAdminByGoogleEmail(decoded.email);
  }
  if (!account) {
    return null;
  }

  return {
    _id: account.id,
    ...sanitizePublicAdminAccount(account),
    role: 'admin',
  };
};

const protect = async (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  const token = extractTokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, session missing or expired' });
  }

  try {
    const adminUser = await verifyAdminTokenPayload(token);
    if (!adminUser) {
      return res.status(401).json({ success: false, message: 'Not authorized, invalid admin session' });
    }

    req.user = adminUser;
    return next();
  } catch (error) {
    console.error('Auth error:', error.message);
    return res.status(401).json({ success: false, message: 'Not authorized, session invalid or expired' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Not authorized as an admin' });
};

/**
 * Non-blocking helper for public GET routes that optionally expose extra drafts to admins.
 */
export const isAuthenticatedAdminRequest = async (req) => {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) return false;
    const adminUser = await verifyAdminTokenPayload(token);
    return Boolean(adminUser && adminUser.role === 'admin');
  } catch {
    return false;
  }
};

export { protect, admin };
