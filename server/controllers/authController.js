import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { isDbConnected } from '../config/db.js';
import {
  SESSION_COOKIE_NAME,
  getCookieOptions,
  constantTimeEqual,
} from '../utils/cookies.js';

// Constant dummy hash used when identifier does not match to keep bcrypt response timing uniform
const DUMMY_BCRYPT_HASH = bcrypt.hashSync('rsv_dummy_constant_time_check_only', 12);

let cachedFallbackHash = null;
let warnedPlaintextFallback = false;

const getConfiguredAdminCredentials = () => {
  const username = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const rawHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  const rawPlain = process.env.ADMIN_PASSWORD || '';

  let passwordHash = '';
  if (rawHash && /^\$2[aby]\$\d{2}\$.{53}$/.test(rawHash)) {
    passwordHash = rawHash;
  } else if (rawPlain) {
    if (!cachedFallbackHash) {
      cachedFallbackHash = bcrypt.hashSync(rawPlain, 12);
    }
    if (!warnedPlaintextFallback) {
      warnedPlaintextFallback = true;
      console.warn(
        'Security Notice: Prefer ADMIN_PASSWORD_HASH (bcrypt hash) over plaintext ADMIN_PASSWORD in server/.env.'
      );
    }
    passwordHash = cachedFallbackHash;
  }

  return { username, email, passwordHash };
};

// @desc    Authenticate admin by username (or email) & password, set HttpOnly JWT cookie
// @route   POST /api/auth/login
// @access  Public
export const authUser = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const rawIdentifier =
    typeof req.body?.username === 'string'
      ? req.body.username
      : typeof req.body?.identifier === 'string'
        ? req.body.identifier
        : typeof req.body?.email === 'string'
          ? req.body.email
          : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const identifier = rawIdentifier.trim().toLowerCase();

  if (!identifier || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide both username and password.',
    });
  }

  try {
    const { username, email, passwordHash } = getConfiguredAdminCredentials();
    const hasEnvCredentials = Boolean((username || email) && passwordHash);

    // 1. Verify against configured environment credentials (primary source of truth)
    if (hasEnvCredentials) {
      const matchesUsername = Boolean(username && constantTimeEqual(identifier, username));
      const matchesEmail = Boolean(email && constantTimeEqual(identifier, email));
      const idMatched = matchesUsername || matchesEmail;

      const passwordMatched = await bcrypt.compare(
        password,
        idMatched ? passwordHash : DUMMY_BCRYPT_HASH
      );

      if (idMatched && passwordMatched) {
        const sessionUser = {
          _id: 'env_admin',
          name: 'Super Admin',
          username: username || email,
          email: email || '',
          role: 'admin',
        };
        const token = generateToken(sessionUser);
        res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions(req));

        return res.json({
          success: true,
          user: sessionUser,
        });
      }
    }

    // 2. Optionally check MongoDB admin users if DB is connected
    if (isDbConnected()) {
      const user = await User.findOne({
        $or: [{ username: identifier }, { email: identifier }],
      }).select('+password');

      if (user && user.role === 'admin') {
        const isMatch = await user.matchPassword(password);
        if (isMatch) {
          const sessionUser = {
            _id: String(user._id),
            name: user.name,
            username: user.username || user.email,
            email: user.email,
            role: user.role,
          };
          const token = generateToken(sessionUser);
          res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions(req));

          return res.json({
            success: true,
            user: sessionUser,
          });
        }
      }
    }

    if (!hasEnvCredentials && !isDbConnected()) {
      return res.status(503).json({
        success: false,
        message:
          'Admin credentials are not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD_HASH in server/.env.',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid username or password',
    });
  } catch (error) {
    console.error('[Auth Login Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Clear HttpOnly admin session cookie
// @route   POST /api/auth/logout
// @access  Public
export const logoutAdmin = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.clearCookie(SESSION_COOKIE_NAME, {
    ...getCookieOptions(req, 0),
    maxAge: undefined,
  });
  return res.json({ success: true, message: 'Signed out successfully' });
};

// @desc    Seed initial DB admin ONLY when explicitly enabled via ALLOW_ADMIN_SETUP + ADMIN_SETUP_KEY
// @route   POST /api/auth/setup
// @access  Restricted
export const setupAdmin = async (req, res) => {
  const setupEnabled = process.env.ALLOW_ADMIN_SETUP === 'true';
  const expectedKey = (process.env.ADMIN_SETUP_KEY || '').trim();
  const providedKey = (req.headers['x-setup-key'] || '').toString().trim();

  if (!setupEnabled || !expectedKey || !constantTimeEqual(providedKey, expectedKey)) {
    return res.status(403).json({
      success: false,
      message: 'Admin setup endpoint is disabled.',
    });
  }

  try {
    if (!isDbConnected()) {
      return res.status(400).json({
        success: false,
        message: 'MongoDB is not connected. Configure ADMIN_USERNAME and ADMIN_PASSWORD_HASH in server/.env.',
      });
    }

    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminUsername = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
    const initialPassword =
      (typeof req.body?.password === 'string' && req.body.password.length >= 8
        ? req.body.password
        : process.env.ADMIN_PASSWORD) || '';

    if (!adminEmail || !initialPassword) {
      return res.status(400).json({
        success: false,
        message: 'ADMIN_EMAIL and a strong initial password (min 8 chars) are required.',
      });
    }

    const adminExists = await User.findOne({ role: 'admin' });
    if (adminExists) {
      return res.status(400).json({ success: false, message: 'Admin user already exists.' });
    }

    await User.create({
      name: 'Super Admin',
      username: adminUsername,
      email: adminEmail,
      password: initialPassword,
      role: 'admin',
    });

    return res.status(201).json({
      success: true,
      message: 'Admin account created.',
    });
  } catch (error) {
    console.error('[Auth Setup Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Verify active admin JWT session
// @route   GET /api/auth/verify
// @access  Private/Admin
export const verifyAdmin = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.json({
    success: true,
    user: req.user,
  });
};
