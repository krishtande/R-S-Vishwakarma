import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { isDbConnected } from '../config/db.js';
import {
  SESSION_COOKIE_NAME,
  getCookieOptions,
  constantTimeEqual,
} from '../utils/cookies.js';
import {
  extractTokenFromRequest,
  verifyAdminTokenPayload,
} from '../middleware/authMiddleware.js';
import {
  isEmailServiceConfigured,
  sendPasswordResetOtpEmail,
} from '../utils/sendEmail.js';
import {
  normalizeIdentifier,
  listAllAdminAccounts,
  findAdminCandidatesByIdentifier,
  findAdminByIdentifier,
  findAdminById,
  findAdminByGoogleEmail,
  checkLoginLockout,
  recordFailedLoginAttempt,
  recordSuccessfulLogin,
  updateAdminPasswordById,
  createAdminAccount,
  updateAdminAccountSettings,
  deleteAdminAccount,
  sanitizePublicAdminAccount,
  createPasswordResetOtp,
  verifyPasswordResetOtp,
  consumePasswordResetCredential,
  maskEmailAddress,
} from '../utils/adminAuthStore.js';

// Constant dummy hash used when identifier does not match to keep bcrypt response timing uniform
const DUMMY_BCRYPT_HASH = bcrypt.hashSync('rsv_dummy_constant_time_check_only', 12);
const REMEMBER_ME_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const DEFAULT_MAX_AGE_MS = 12 * 60 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 8;

const validatePasswordStrength = (password) => {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  }
  if (password.length > 128) {
    return 'Password cannot exceed 128 characters.';
  }
  return null;
};

const issueAdminSessionCookie = (req, res, account, rememberMe = false) => {
  const sessionUser = {
    _id: account.id,
    name: account.name || 'Super Admin',
    username: account.username || account.email || 'admin',
    email: account.email || '',
    role: 'admin',
    googleAllowed: account.googleAllowed !== false,
    lastLoginAt: new Date().toISOString(),
  };

  const maxAgeMs = rememberMe ? REMEMBER_ME_MAX_AGE_MS : DEFAULT_MAX_AGE_MS;
  const token = generateToken(sessionUser, { rememberMe });
  res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions(req, maxAgeMs));
  return sessionUser;
};

// @desc    Public auth capability metadata + non-blocking session check (never leaks user info unauthenticated)
// @route   GET /api/auth/config
// @access  Public
export const getAuthConfig = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();

  let authenticated = false;
  let user = null;
  try {
    const token = extractTokenFromRequest(req);
    if (token) {
      const resolvedUser = await verifyAdminTokenPayload(token);
      if (resolvedUser && resolvedUser.role === 'admin') {
        authenticated = true;
        user = resolvedUser;
      }
    }
  } catch {
    authenticated = false;
    user = null;
  }

  return res.json({
    success: true,
    authenticated,
    ...(user ? { user } : {}),
    googleEnabled: Boolean(googleClientId),
    googleClientId,
    emailRecoveryEnabled: isEmailServiceConfigured(),
    minPasswordLength: MIN_PASSWORD_LENGTH,
  });
};

// @desc    Authenticate admin by email or username + matching password, set HttpOnly JWT cookie
// @route   POST /api/auth/login
// @access  Public
export const authUser = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const rawIdentifier =
    typeof req.body?.identifier === 'string'
      ? req.body.identifier
      : typeof req.body?.email === 'string'
        ? req.body.email
        : typeof req.body?.username === 'string'
          ? req.body.username
          : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const rememberMe = Boolean(req.body?.rememberMe);

  const identifier = normalizeIdentifier(rawIdentifier);

  if (!identifier || !password) {
    console.warn(
      `[Auth Login Failed] reason="missing_fields" hasIdentifier=${Boolean(identifier)} hasPassword=${Boolean(password)}`
    );
    return res.status(400).json({
      success: false,
      message: 'Please provide both email/username and password.',
    });
  }

  try {
    const lockout = checkLoginLockout(identifier);
    if (lockout.locked) {
      console.warn(
        `[Auth Login Blocked] identifier="${identifier}" reason="account_locked" retryAfterSeconds=${lockout.retryAfterSeconds}`
      );
      return res.status(429).json({
        success: false,
        code: 'ACCOUNT_LOCKED',
        retryAfterSeconds: lockout.retryAfterSeconds,
        message: `Too many failed attempts for this account. Try again in ${Math.ceil(
          lockout.retryAfterSeconds / 60
        )} minute(s).`,
      });
    }

    const accounts = await listAllAdminAccounts();
    if (accounts.length === 0) {
      console.error(
        `[Auth Login Error] reason="no_admin_accounts_configured" dbConnected=${isDbConnected()}`
      );
      return res.status(503).json({
        success: false,
        message:
          'Admin credentials are not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) in environment variables.',
      });
    }

    const candidates = await findAdminCandidatesByIdentifier(identifier);
    const verifiableCandidates = candidates.filter((acc) => Boolean(acc.passwordHash));

    let matchedAccount = null;
    if (verifiableCandidates.length === 0) {
      await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    } else {
      for (const candidate of verifiableCandidates) {
        if (await bcrypt.compare(password, candidate.passwordHash)) {
          matchedAccount = candidate;
          break;
        }
      }
    }

    if (!matchedAccount) {
      const failInfo = recordFailedLoginAttempt(identifier);
      const failureReason =
        candidates.length === 0
          ? 'account_not_found'
          : verifiableCandidates.length === 0
            ? 'empty_password_hash'
            : 'password_mismatch';

      console.warn(
        `[Auth Login Failed] identifier="${identifier}" reason="${failureReason}" checkedSources="${
          candidates.map((c) => c.source).join(',') || 'none'
        }" remainingAttempts=${failInfo.remainingAttempts} dbConnected=${isDbConnected()}`
      );

      if (failInfo.locked) {
        return res.status(429).json({
          success: false,
          code: 'ACCOUNT_LOCKED',
          retryAfterSeconds: failInfo.retryAfterSeconds,
          message: `Too many failed login attempts. Account locked for ${Math.ceil(
            failInfo.retryAfterSeconds / 60
          )} minutes.`,
        });
      }

      return res.status(401).json({
        success: false,
        code: 'INVALID_CREDENTIALS',
        remainingAttempts: failInfo.remainingAttempts,
        message: 'Invalid email/username or password',
      });
    }

    await recordSuccessfulLogin(matchedAccount, 'password');
    const sessionUser = issueAdminSessionCookie(req, res, matchedAccount, rememberMe);
    console.info(
      `[Auth Login Success] identifier="${identifier}" accountId="${matchedAccount.id}" source="${matchedAccount.source}" rememberMe=${rememberMe}`
    );

    return res.json({
      success: true,
      user: sessionUser,
    });
  } catch (error) {
    console.error('[Auth Login Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Authenticate admin using verified Google ID token (GIS)
// @route   POST /api/auth/google
// @access  Public
export const googleAuthLogin = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  const googleClientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  if (!googleClientId) {
    console.warn('[Google Auth Failed] reason="missing_GOOGLE_CLIENT_ID"');
    return res.status(503).json({
      success: false,
      code: 'GOOGLE_NOT_CONFIGURED',
      message:
        'Google Sign-In is not configured on this server yet. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and ADMIN_EMAILS in server/.env.',
    });
  }

  const credential = typeof req.body?.credential === 'string' ? req.body.credential.trim() : '';
  const rememberMe = Boolean(req.body?.rememberMe);

  if (!credential) {
    return res.status(400).json({
      success: false,
      message: 'Google ID token credential is required.',
    });
  }

  try {
    const oauthClient = googleClientSecret
      ? new OAuth2Client(googleClientId, googleClientSecret)
      : new OAuth2Client(googleClientId);
    const ticket = await oauthClient.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });

    const payload = ticket.getPayload();
    const audienceList = Array.isArray(payload?.aud) ? payload.aud : [payload?.aud];
    if (!payload || !audienceList.includes(googleClientId)) {
      console.warn('[Google Auth Failed] reason="audience_mismatch"');
      return res.status(401).json({
        success: false,
        message: 'Invalid Google token audience.',
      });
    }

    if (!payload.email || payload.email_verified !== true) {
      console.warn('[Google Auth Failed] reason="email_not_verified"');
      return res.status(401).json({
        success: false,
        message: 'Google account email could not be verified.',
      });
    }

    const matchedAccount = await findAdminByGoogleEmail(payload.email);
    if (!matchedAccount || matchedAccount.googleAllowed === false) {
      const reason = !matchedAccount ? 'not_in_ADMIN_EMAILS' : 'google_disabled_for_user';
      console.warn(
        `[Google Auth Denied] email="${normalizeIdentifier(payload.email)}" reason="${reason}"`
      );
      return res.status(403).json({
        success: false,
        code: 'ACCESS_DENIED',
        message: 'Access denied',
      });
    }

    await recordSuccessfulLogin(matchedAccount, 'google');
    console.info(
      `[Google Auth Success] email="${normalizeIdentifier(payload.email)}" accountId="${matchedAccount.id}"`
    );
    const sessionUser = issueAdminSessionCookie(
      req,
      res,
      {
        ...matchedAccount,
        name: matchedAccount.name || payload.name || 'Admin',
        email: normalizeIdentifier(payload.email),
      },
      rememberMe
    );

    return res.json({
      success: true,
      user: sessionUser,
    });
  } catch (error) {
    console.error('[Google Auth Error]:', error.message);
    return res.status(401).json({
      success: false,
      message: 'Google authentication failed or token expired. Please try again.',
    });
  }
};

// @desc    Request a 6-digit password reset OTP emailed to the admin's registered address
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const rawIdentifier =
    typeof req.body?.identifier === 'string'
      ? req.body.identifier
      : typeof req.body?.email === 'string'
        ? req.body.email
        : typeof req.body?.username === 'string'
          ? req.body.username
          : '';
  const identifier = normalizeIdentifier(rawIdentifier);

  if (!identifier) {
    return res.status(400).json({
      success: false,
      message: 'Please enter your admin email address or username.',
    });
  }

  if (!isEmailServiceConfigured()) {
    return res.status(503).json({
      success: false,
      emailConfigured: false,
      code: 'SMTP_NOT_CONFIGURED',
      message:
        'Password reset email delivery is not configured on this server yet. Configure EMAIL_USER and EMAIL_PASS in server/.env, or run `npm run hash-password` in server/.',
    });
  }

  try {
    const account = await findAdminByIdentifier(identifier);
    if (!account || !account.email) {
      return res.json({
        success: true,
        expiresInMinutes: 10,
        resendCooldownSeconds: 60,
        message:
          'If an authorized administrator account matches, a 6-digit verification code has been sent to its registered email.',
      });
    }

    const otpResult = createPasswordResetOtp(account);
    if (!otpResult.ok) {
      return res.status(429).json({
        success: false,
        retryAfterSeconds: otpResult.waitSeconds,
        message: `Please wait ${otpResult.waitSeconds}s before requesting another code.`,
      });
    }

    const emailRes = await sendPasswordResetOtpEmail({
      to: account.email,
      name: account.name || account.username,
      otpCode: otpResult.otpCode,
      expiresInMinutes: otpResult.expiresInMinutes,
    });

    if (!emailRes.sent) {
      return res.status(502).json({
        success: false,
        emailConfigured: true,
        code: 'EMAIL_SEND_FAILED',
        message:
          'Unable to send the verification email right now. Please verify SMTP settings in server/.env.',
      });
    }

    return res.json({
      success: true,
      maskedEmail: maskEmailAddress(account.email),
      expiresInMinutes: otpResult.expiresInMinutes,
      resendCooldownSeconds: 60,
      message: `Verification code sent to ${maskEmailAddress(account.email)}.`,
    });
  } catch (error) {
    console.error('[Forgot Password Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Verify 6-digit password reset OTP and issue short-lived resetSessionToken
// @route   POST /api/auth/verify-reset-code
// @access  Public
export const verifyResetCode = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const rawIdentifier =
    typeof req.body?.identifier === 'string'
      ? req.body.identifier
      : typeof req.body?.email === 'string'
        ? req.body.email
        : '';
  const identifier = normalizeIdentifier(rawIdentifier);
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

  if (!identifier || !code) {
    return res.status(400).json({
      success: false,
      message: 'Account email/username and 6-digit code are required.',
    });
  }

  try {
    const account = await findAdminByIdentifier(identifier);
    if (!account) {
      return res.status(400).json({
        success: false,
        message: 'Verification code is invalid or expired.',
      });
    }

    const result = verifyPasswordResetOtp(account, code);
    if (!result.ok) {
      return res.status(result.status || 400).json({
        success: false,
        message: result.message,
      });
    }

    return res.json({
      success: true,
      resetSessionToken: result.resetSessionToken,
      message: 'Code verified. You can now set a new password.',
    });
  } catch (error) {
    console.error('[Verify Reset Code Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Reset admin password using verified OTP or resetSessionToken
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const rawIdentifier =
    typeof req.body?.identifier === 'string'
      ? req.body.identifier
      : typeof req.body?.email === 'string'
        ? req.body.email
        : '';
  const identifier = normalizeIdentifier(rawIdentifier);
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  const resetSessionToken =
    typeof req.body?.resetSessionToken === 'string' ? req.body.resetSessionToken.trim() : '';

  if (!identifier) {
    return res.status(400).json({
      success: false,
      message: 'Account email or username is required.',
    });
  }

  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) {
    return res.status(400).json({ success: false, message: strengthError });
  }

  try {
    const account = await findAdminByIdentifier(identifier);
    if (!account) {
      return res.status(400).json({
        success: false,
        message: 'Reset session expired or invalid. Please request a new verification code.',
      });
    }

    const verified = consumePasswordResetCredential(account, { code, resetSessionToken });
    if (!verified.ok) {
      return res.status(verified.status || 400).json({
        success: false,
        message: verified.message,
      });
    }

    await updateAdminPasswordById(account, newPassword);

    return res.json({
      success: true,
      message: 'Password updated successfully. You can now sign in with your new password.',
    });
  } catch (error) {
    console.error('[Reset Password Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Change password for authenticated admin
// @route   POST /api/auth/change-password
// @access  Private/Admin
export const changePassword = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const currentPassword =
    typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) {
    return res.status(400).json({ success: false, message: strengthError });
  }

  try {
    const account = await findAdminById(req.user._id);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }

    if (account.passwordHash) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Please enter your current password.',
        });
      }
      const matchesCurrent = await bcrypt.compare(currentPassword, account.passwordHash);
      if (!matchesCurrent) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      if (currentPassword === newPassword) {
        return res.status(400).json({
          success: false,
          message: 'New password must be different from your current password.',
        });
      }
    }

    await updateAdminPasswordById(account, newPassword);

    return res.json({
      success: true,
      message: 'Your password has been updated.',
    });
  } catch (error) {
    console.error('[Change Password Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    List authorized admin accounts (hashes never returned)
// @route   GET /api/auth/admins
// @access  Private/Admin
export const getAdminAccounts = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const accounts = await listAllAdminAccounts();
    const googleClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
    return res.json({
      success: true,
      accounts: accounts.map(sanitizePublicAdminAccount),
      capabilities: {
        googleEnabled: Boolean(googleClientId),
        emailRecoveryEnabled: isEmailServiceConfigured(),
      },
    });
  } catch (error) {
    console.error('[List Admins Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Create a new admin user with dedicated email/username & hashed password
// @route   POST /api/auth/admins
// @access  Private/Admin
export const addAdminAccount = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const result = await createAdminAccount({
      name: req.body?.name,
      email: req.body?.email,
      username: req.body?.username,
      password: req.body?.password,
      googleAllowed: req.body?.googleAllowed !== false,
    });

    if (!result.ok) {
      return res.status(result.status || 400).json({
        success: false,
        message: result.message,
      });
    }

    return res.status(201).json({
      success: true,
      account: result.account,
    });
  } catch (error) {
    console.error('[Create Admin Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Update admin account permissions (e.g., Google Sign-In toggle)
// @route   PATCH /api/auth/admins/:id
// @access  Private/Admin
export const patchAdminAccount = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const updated = await updateAdminAccountSettings(req.params.id, {
      googleAllowed:
        typeof req.body?.googleAllowed === 'boolean' ? req.body.googleAllowed : undefined,
      name: typeof req.body?.name === 'string' ? req.body.name : undefined,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }

    return res.json({ success: true, account: updated });
  } catch (error) {
    console.error('[Update Admin Error]:', error.message);
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Delete secondary admin account
// @route   DELETE /api/auth/admins/:id
// @access  Private/Admin
export const removeAdminAccount = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const result = await deleteAdminAccount(req.params.id, req.user._id);
    if (!result.ok) {
      return res.status(result.status || 400).json({
        success: false,
        message: result.message,
      });
    }

    return res.json({ success: true, message: 'Admin account removed.' });
  } catch (error) {
    console.error('[Delete Admin Error]:', error.message);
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
