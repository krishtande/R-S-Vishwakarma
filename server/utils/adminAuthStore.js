import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { getJwtSecret } from './jwtSecret.js';
import { constantTimeEqual } from './cookies.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const AUTH_STORE_FILE = path.join(__dirname, '../data/admin-auth.json');

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESET_SESSION_TTL_MS = 15 * 60 * 1000; // 15 minutes after OTP verified
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_ATTEMPTS = 5;
const MAX_LOGIN_FAILURES = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

let cachedLegacyEnvHash = null;
let cachedLegacyEnvPlain = null;
let warnedPlaintextFallback = false;
let warnedInvalidHash = false;
let warnedWhitespacePassword = false;

const defaultState = () => ({
  primaryEnvOverride: null,
  accounts: [],
  resetRequests: {},
  failedAttempts: {},
});

const ensureDataDir = () => {
  const dir = path.dirname(AUTH_STORE_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

export const loadAuthState = () => {
  try {
    if (!fs.existsSync(AUTH_STORE_FILE)) {
      return defaultState();
    }
    const raw = fs.readFileSync(AUTH_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      primaryEnvOverride:
        parsed?.primaryEnvOverride && typeof parsed.primaryEnvOverride === 'object'
          ? parsed.primaryEnvOverride
          : null,
      accounts: Array.isArray(parsed?.accounts) ? parsed.accounts : [],
      resetRequests:
        parsed?.resetRequests && typeof parsed.resetRequests === 'object'
          ? parsed.resetRequests
          : {},
      failedAttempts:
        parsed?.failedAttempts && typeof parsed.failedAttempts === 'object'
          ? parsed.failedAttempts
          : {},
    };
  } catch (err) {
    console.warn('[AdminAuthStore] Failed reading state, resetting cleanly:', err.message);
    return defaultState();
  }
};

export const saveAuthState = (state) => {
  ensureDataDir();
  const payload = {
    primaryEnvOverride: state.primaryEnvOverride || null,
    accounts: Array.isArray(state.accounts) ? state.accounts : [],
    resetRequests: state.resetRequests || {},
    failedAttempts: state.failedAttempts || {},
  };
  fs.writeFileSync(AUTH_STORE_FILE, JSON.stringify(payload, null, 2), 'utf8');
};

export const hashOpaqueToken = (value) =>
  crypto
    .createHmac('sha256', getJwtSecret())
    .update(String(value || ''))
    .digest('hex');

export const normalizeIdentifier = (value) =>
  typeof value === 'string' ? value.trim().toLowerCase() : '';

export const isValidEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());

export const getEnvAdminBaseCredentials = () => {
  const username = normalizeIdentifier(process.env.ADMIN_USERNAME || '');
  const email = normalizeIdentifier(process.env.ADMIN_EMAIL || '');
  const rawHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  const rawPlain = process.env.ADMIN_PASSWORD || '';

  let passwordHash = '';
  if (rawHash) {
    if (/^\$2[aby]\$\d{2}\$.{53}$/.test(rawHash)) {
      passwordHash = rawHash;
    } else if (!warnedInvalidHash) {
      warnedInvalidHash = true;
      console.error(
        `[Auth Config Error] ADMIN_PASSWORD_HASH (length=${rawHash.length}) is not a valid 60-character bcrypt hash ($2b$12$...). Run "npm run hash-password" inside server/.`
      );
    }
  }

  if (!passwordHash && rawPlain) {
    if (rawPlain !== rawPlain.trim() && !warnedWhitespacePassword) {
      warnedWhitespacePassword = true;
      console.warn(
        '[Auth Config Notice] ADMIN_PASSWORD contains leading or trailing whitespace. Double-check your env value.'
      );
    }
    if (!cachedLegacyEnvHash || cachedLegacyEnvPlain !== rawPlain) {
      cachedLegacyEnvPlain = rawPlain;
      cachedLegacyEnvHash = bcrypt.hashSync(rawPlain, 12);
    }
    if (!warnedPlaintextFallback) {
      warnedPlaintextFallback = true;
      console.warn(
        'Security Notice: Prefer ADMIN_PASSWORD_HASH (bcrypt hash) over plaintext ADMIN_PASSWORD in server/.env.'
      );
    }
    passwordHash = cachedLegacyEnvHash;
  }

  return { username, email, passwordHash };
};

export const getEnvGoogleEmails = () => {
  const raw = String(process.env.ADMIN_EMAILS || '');
  return raw
    .split(',')
    .map((entry) => normalizeIdentifier(entry))
    .filter((entry) => isValidEmail(entry));
};

export const buildPrimaryEnvAdminAccount = (state = loadAuthState()) => {
  const { username, email, passwordHash: envPasswordHash } = getEnvAdminBaseCredentials();
  if (!username && !email) return null;

  const override = state.primaryEnvOverride;
  let effectiveHash = envPasswordHash;
  let passwordUpdatedAt = null;

  if (override?.passwordHash) {
    // Only keep runtime password reset override if .env hash hasn't been manually rotated
    if (!override.baseEnvHashSnapshot || override.baseEnvHashSnapshot === envPasswordHash) {
      effectiveHash = override.passwordHash;
      passwordUpdatedAt = override.passwordUpdatedAt || null;
    }
  }

  return {
    id: 'env_admin',
    source: 'env',
    name: 'Super Admin',
    username: username || email,
    email,
    passwordHash: effectiveHash,
    googleAllowed: override?.googleAllowed !== false,
    lastLoginAt: override?.lastLoginAt || null,
    lastLoginProvider: override?.lastLoginProvider || null,
    passwordUpdatedAt,
    isPrimary: true,
  };
};

export const listAllAdminAccounts = async () => {
  const state = loadAuthState();
  const combined = [];

  const envAccount = buildPrimaryEnvAdminAccount(state);
  if (envAccount) {
    combined.push(envAccount);
  }

  for (const acc of state.accounts) {
    if (!acc || typeof acc !== 'object') continue;
    combined.push({
      id: String(acc.id),
      source: 'file',
      name: acc.name || acc.username || acc.email || 'Admin',
      username: normalizeIdentifier(acc.username || ''),
      email: normalizeIdentifier(acc.email || ''),
      passwordHash: acc.passwordHash || '',
      googleAllowed: acc.googleAllowed !== false,
      lastLoginAt: acc.lastLoginAt || null,
      lastLoginProvider: acc.lastLoginProvider || null,
      passwordUpdatedAt: acc.passwordUpdatedAt || acc.updatedAt || null,
      createdAt: acc.createdAt || null,
      isPrimary: false,
    });
  }

  if (isDbConnected()) {
    const dbUsers = await User.find({ role: 'admin' }).select('+password').lean();
    for (const user of dbUsers) {
      const email = normalizeIdentifier(user.email);
      const username = normalizeIdentifier(user.username || '');
      const duplicate = combined.some(
        (existing) =>
          (email && existing.email === email) || (username && existing.username === username)
      );
      if (!duplicate) {
        combined.push({
          id: String(user._id),
          source: 'db',
          name: user.name || 'Admin',
          username: username || email,
          email,
          passwordHash: user.password || '',
          googleAllowed: user.googleAllowed !== false,
          lastLoginAt: user.lastLoginAt || null,
          lastLoginProvider: user.lastLoginProvider || null,
          passwordUpdatedAt: user.updatedAt || null,
          createdAt: user.createdAt || null,
          isPrimary: false,
        });
      }
    }
  }

  return combined;
};

export const findAdminCandidatesByIdentifier = async (identifier) => {
  const normalized = normalizeIdentifier(identifier);
  if (!normalized) return [];

  const state = loadAuthState();
  const candidates = [];

  const envAccount = buildPrimaryEnvAdminAccount(state);
  if (
    envAccount &&
    ((envAccount.email && constantTimeEqual(normalized, envAccount.email)) ||
      (envAccount.username && constantTimeEqual(normalized, envAccount.username)))
  ) {
    candidates.push(envAccount);
  }

  for (const acc of state.accounts) {
    if (!acc || typeof acc !== 'object') continue;
    const accEmail = normalizeIdentifier(acc.email || '');
    const accUsername = normalizeIdentifier(acc.username || '');
    if (
      (accEmail && constantTimeEqual(normalized, accEmail)) ||
      (accUsername && constantTimeEqual(normalized, accUsername))
    ) {
      candidates.push({
        id: String(acc.id),
        source: 'file',
        name: acc.name || accUsername || accEmail || 'Admin',
        username: accUsername || accEmail,
        email: accEmail,
        passwordHash: acc.passwordHash || '',
        googleAllowed: acc.googleAllowed !== false,
        lastLoginAt: acc.lastLoginAt || null,
        lastLoginProvider: acc.lastLoginProvider || null,
        passwordUpdatedAt: acc.passwordUpdatedAt || acc.updatedAt || null,
        createdAt: acc.createdAt || null,
        isPrimary: false,
      });
    }
  }

  if (isDbConnected()) {
    const dbUsers = await User.find({
      role: 'admin',
      $or: [{ email: normalized }, { username: normalized }],
    })
      .select('+password')
      .lean();

    for (const user of dbUsers) {
      const email = normalizeIdentifier(user.email);
      const username = normalizeIdentifier(user.username || '');
      candidates.push({
        id: String(user._id),
        source: 'db',
        name: user.name || 'Admin',
        username: username || email,
        email,
        passwordHash: user.password || '',
        googleAllowed: user.googleAllowed !== false,
        lastLoginAt: user.lastLoginAt || null,
        lastLoginProvider: user.lastLoginProvider || null,
        passwordUpdatedAt: user.updatedAt || null,
        createdAt: user.createdAt || null,
        isPrimary: false,
      });
    }
  }

  return candidates;
};

export const findAdminByIdentifier = async (identifier) => {
  const candidates = await findAdminCandidatesByIdentifier(identifier);
  if (candidates.length === 0) return null;
  return candidates.find((c) => Boolean(c.passwordHash)) || candidates[0];
};

export const findAdminById = async (id) => {
  if (!id) return null;
  const target = String(id);
  const accounts = await listAllAdminAccounts();
  const matched = accounts.find((acc) => acc.id === target);
  if (matched) return matched;

  if (isDbConnected() && target !== 'env_admin' && !target.startsWith('adm_') && !target.startsWith('google_')) {
    const user = await User.findById(target).select('+password').lean().catch(() => null);
    if (user && user.role === 'admin') {
      const email = normalizeIdentifier(user.email);
      const username = normalizeIdentifier(user.username || '');
      return {
        id: String(user._id),
        source: 'db',
        name: user.name || 'Admin',
        username: username || email,
        email,
        passwordHash: user.password || '',
        googleAllowed: user.googleAllowed !== false,
        lastLoginAt: user.lastLoginAt || null,
        lastLoginProvider: user.lastLoginProvider || null,
        passwordUpdatedAt: user.updatedAt || null,
        createdAt: user.createdAt || null,
        isPrimary: false,
      };
    }
  }

  return null;
};

export const findAdminByGoogleEmail = async (googleEmail) => {
  const normalized = normalizeIdentifier(googleEmail);
  if (!isValidEmail(normalized)) return null;

  // Strictly require the email to be present in the comma-separated ADMIN_EMAILS env variable
  const allowlistedEmails = getEnvGoogleEmails();
  const isAllowlisted = allowlistedEmails.some((allowed) => constantTimeEqual(normalized, allowed));
  if (!isAllowlisted) {
    return null;
  }

  const accounts = await listAllAdminAccounts();
  const matchedAccount = accounts.find(
    (acc) => acc.email && constantTimeEqual(normalized, acc.email)
  );
  if (matchedAccount) {
    return matchedAccount;
  }

  return {
    id: `google_${hashOpaqueToken(normalized).slice(0, 12)}`,
    source: 'google_env',
    name: normalized.split('@')[0],
    username: normalized,
    email: normalized,
    passwordHash: '',
    googleAllowed: true,
    isPrimary: false,
  };
};

export const checkLoginLockout = (identifier) => {
  const normalized = normalizeIdentifier(identifier);
  if (!normalized) return { locked: false, retryAfterSeconds: 0 };

  const state = loadAuthState();
  const record = state.failedAttempts[normalized];
  if (!record) return { locked: false, retryAfterSeconds: 0 };

  const now = Date.now();
  if (record.lockedUntil && record.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((record.lockedUntil - now) / 1000)),
    };
  }

  if (record.firstFailedAt && now - record.firstFailedAt > LOCKOUT_WINDOW_MS) {
    delete state.failedAttempts[normalized];
    saveAuthState(state);
    return { locked: false, retryAfterSeconds: 0 };
  }

  return {
    locked: false,
    retryAfterSeconds: 0,
    attemptsUsed: record.count || 0,
    remainingAttempts: Math.max(0, MAX_LOGIN_FAILURES - (record.count || 0)),
  };
};

export const recordFailedLoginAttempt = (identifier) => {
  const normalized = normalizeIdentifier(identifier);
  if (!normalized) {
    return { locked: false, remainingAttempts: MAX_LOGIN_FAILURES, retryAfterSeconds: 0 };
  }

  const state = loadAuthState();
  const now = Date.now();
  const existing = state.failedAttempts[normalized];

  const expired =
    !existing ||
    (existing.lockedUntil && existing.lockedUntil <= now) ||
    now - (existing.firstFailedAt || now) > LOCKOUT_WINDOW_MS;

  const next = expired
    ? { count: 1, firstFailedAt: now, lockedUntil: null }
    : {
        count: (existing.count || 0) + 1,
        firstFailedAt: existing.firstFailedAt || now,
        lockedUntil: existing.lockedUntil || null,
      };

  if (next.count >= MAX_LOGIN_FAILURES) {
    next.lockedUntil = now + LOCKOUT_WINDOW_MS;
  }

  state.failedAttempts[normalized] = next;
  saveAuthState(state);

  return {
    locked: Boolean(next.lockedUntil && next.lockedUntil > now),
    remainingAttempts: Math.max(0, MAX_LOGIN_FAILURES - next.count),
    retryAfterSeconds: next.lockedUntil
      ? Math.max(1, Math.ceil((next.lockedUntil - now) / 1000))
      : 0,
  };
};

export const clearFailedLoginAttempts = (identifiers = []) => {
  const state = loadAuthState();
  let changed = false;
  for (const id of identifiers) {
    const normalized = normalizeIdentifier(id);
    if (normalized && state.failedAttempts[normalized]) {
      delete state.failedAttempts[normalized];
      changed = true;
    }
  }
  if (changed) {
    saveAuthState(state);
  }
};

export const recordSuccessfulLogin = async (account, provider = 'password') => {
  if (!account) return;
  const nowIso = new Date().toISOString();
  clearFailedLoginAttempts([account.email, account.username]);

  if (account.id === 'env_admin') {
    const state = loadAuthState();
    const { passwordHash: envPasswordHash } = getEnvAdminBaseCredentials();
    state.primaryEnvOverride = {
      ...(state.primaryEnvOverride || {}),
      baseEnvHashSnapshot: state.primaryEnvOverride?.baseEnvHashSnapshot || envPasswordHash,
      lastLoginAt: nowIso,
      lastLoginProvider: provider,
    };
    saveAuthState(state);
    return;
  }

  if (account.source === 'file') {
    const state = loadAuthState();
    const idx = state.accounts.findIndex((item) => item.id === account.id);
    if (idx !== -1) {
      state.accounts[idx].lastLoginAt = nowIso;
      state.accounts[idx].lastLoginProvider = provider;
      saveAuthState(state);
    }
    return;
  }

  if (account.source === 'db' && isDbConnected()) {
    await User.findByIdAndUpdate(account.id, {
      lastLoginAt: new Date(),
      lastLoginProvider: provider,
    }).catch(() => {});
  }
};

export const updateAdminPasswordById = async (account, newPlainPassword) => {
  if (!account) {
    throw new Error('Admin account not found.');
  }

  const salt = await bcrypt.genSalt(12);
  const newHash = await bcrypt.hash(String(newPlainPassword), salt);
  const nowIso = new Date().toISOString();

  if (account.id === 'env_admin') {
    const state = loadAuthState();
    const { passwordHash: envPasswordHash } = getEnvAdminBaseCredentials();
    state.primaryEnvOverride = {
      ...(state.primaryEnvOverride || {}),
      passwordHash: newHash,
      baseEnvHashSnapshot: envPasswordHash,
      passwordUpdatedAt: nowIso,
    };
    saveAuthState(state);
  } else if (account.source === 'file') {
    const state = loadAuthState();
    const idx = state.accounts.findIndex((item) => item.id === account.id);
    if (idx === -1) {
      throw new Error('Admin account record missing.');
    }
    state.accounts[idx].passwordHash = newHash;
    state.accounts[idx].passwordUpdatedAt = nowIso;
    state.accounts[idx].updatedAt = nowIso;
    saveAuthState(state);
  }

  // Keep MongoDB User synchronized if connected and a matching email/ID exists
  if (isDbConnected()) {
    let dbUser = null;
    if (account.source === 'db') {
      dbUser = await User.findById(account.id).select('+password');
    } else if (account.email) {
      dbUser = await User.findOne({ email: account.email, role: 'admin' }).select('+password');
    }
    if (dbUser) {
      dbUser.password = String(newPlainPassword); // pre-save hook hashes with bcrypt cost 12
      await dbUser.save();
    }
  }

  clearFailedLoginAttempts([account.email, account.username]);
  return true;
};

export const createAdminAccount = async ({
  name,
  email,
  username,
  password,
  googleAllowed = true,
}) => {
  const cleanName = String(name || '').trim();
  const cleanEmail = normalizeIdentifier(email);
  const cleanUsername = normalizeIdentifier(username || '');

  if (!cleanName || cleanName.length < 2) {
    return { ok: false, status: 400, message: 'Admin name must be at least 2 characters.' };
  }
  if (!isValidEmail(cleanEmail)) {
    return { ok: false, status: 400, message: 'Please provide a valid email address.' };
  }
  if (cleanUsername && !/^[a-z0-9._-]{3,32}$/.test(cleanUsername)) {
    return {
      ok: false,
      status: 400,
      message: 'Username must be 3-32 characters (letters, numbers, dot, underscore, hyphen).',
    };
  }
  if (!password || String(password).length < 8) {
    return {
      ok: false,
      status: 400,
      message: 'Password must be at least 8 characters long.',
    };
  }

  const existing = await listAllAdminAccounts();
  if (existing.some((acc) => acc.email === cleanEmail)) {
    return { ok: false, status: 409, message: 'An admin account with this email already exists.' };
  }
  if (cleanUsername && existing.some((acc) => acc.username === cleanUsername)) {
    return {
      ok: false,
      status: 409,
      message: 'An admin account with this username already exists.',
    };
  }

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(String(password), salt);
  const nowIso = new Date().toISOString();
  const id = `adm_${crypto.randomBytes(6).toString('hex')}`;

  const record = {
    id,
    name: cleanName,
    username: cleanUsername || cleanEmail,
    email: cleanEmail,
    passwordHash,
    googleAllowed: Boolean(googleAllowed),
    lastLoginAt: null,
    lastLoginProvider: null,
    passwordUpdatedAt: nowIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const state = loadAuthState();
  state.accounts.push(record);
  saveAuthState(state);

  return {
    ok: true,
    account: sanitizePublicAdminAccount({ ...record, source: 'file', isPrimary: false }),
  };
};

export const updateAdminAccountSettings = async (id, { googleAllowed, name }) => {
  if (id === 'env_admin') {
    const state = loadAuthState();
    state.primaryEnvOverride = {
      ...(state.primaryEnvOverride || {}),
      ...(typeof googleAllowed === 'boolean' ? { googleAllowed } : {}),
    };
    saveAuthState(state);
    return sanitizePublicAdminAccount(buildPrimaryEnvAdminAccount(state));
  }

  const state = loadAuthState();
  const idx = state.accounts.findIndex((item) => item.id === id);
  if (idx !== -1) {
    if (typeof googleAllowed === 'boolean') {
      state.accounts[idx].googleAllowed = googleAllowed;
    }
    if (typeof name === 'string' && name.trim().length >= 2) {
      state.accounts[idx].name = name.trim();
    }
    state.accounts[idx].updatedAt = new Date().toISOString();
    saveAuthState(state);
    return sanitizePublicAdminAccount({ ...state.accounts[idx], source: 'file', isPrimary: false });
  }

  return null;
};

export const deleteAdminAccount = async (id, actingAdminId) => {
  if (id === 'env_admin') {
    return { ok: false, status: 400, message: 'Primary environment admin cannot be removed.' };
  }
  if (String(id) === String(actingAdminId)) {
    return { ok: false, status: 400, message: 'You cannot remove your currently active session account.' };
  }

  const state = loadAuthState();
  const beforeLen = state.accounts.length;
  state.accounts = state.accounts.filter((item) => item.id !== id);
  if (state.accounts.length !== beforeLen) {
    saveAuthState(state);
    return { ok: true };
  }

  if (isDbConnected()) {
    const deleted = await User.findOneAndDelete({ _id: id, role: 'admin' });
    if (deleted) {
      return { ok: true };
    }
  }

  return { ok: false, status: 404, message: 'Admin account not found.' };
};

export const sanitizePublicAdminAccount = (acc) => {
  if (!acc) return null;
  return {
    id: acc.id,
    name: acc.name,
    username: acc.username,
    email: acc.email,
    source: acc.source,
    isPrimary: Boolean(acc.isPrimary),
    googleAllowed: acc.googleAllowed !== false,
    lastLoginAt: acc.lastLoginAt || null,
    lastLoginProvider: acc.lastLoginProvider || null,
    passwordUpdatedAt: acc.passwordUpdatedAt || null,
  };
};

// --- OTP Password Reset Helpers ---

export const createPasswordResetOtp = (account) => {
  const emailKey = normalizeIdentifier(account.email || account.username);
  const state = loadAuthState();
  const existing = state.resetRequests[emailKey];
  const now = Date.now();

  if (existing?.lastSentAt && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
    const waitSeconds = Math.max(1, Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000));
    return { ok: false, waitSeconds };
  }

  const otpCode = String(crypto.randomInt(100000, 1000000));
  state.resetRequests[emailKey] = {
    accountId: account.id,
    email: account.email,
    codeHash: hashOpaqueToken(`${emailKey}:${otpCode}`),
    expiresAt: now + OTP_TTL_MS,
    lastSentAt: now,
    attempts: 0,
    resetSessionTokenHash: null,
    resetSessionExpiresAt: null,
  };
  saveAuthState(state);

  return { ok: true, otpCode, expiresInMinutes: 10 };
};

export const verifyPasswordResetOtp = (account, rawCode) => {
  const emailKey = normalizeIdentifier(account.email || account.username);
  const code = String(rawCode || '').trim();
  if (!/^\d{6}$/.test(code)) {
    return { ok: false, status: 400, message: 'Please enter a valid 6-digit verification code.' };
  }

  const state = loadAuthState();
  const record = state.resetRequests[emailKey];
  const now = Date.now();

  if (!record || !record.codeHash) {
    return { ok: false, status: 400, message: 'No active reset request found. Please request a new code.' };
  }

  if (record.expiresAt <= now) {
    delete state.resetRequests[emailKey];
    saveAuthState(state);
    return { ok: false, status: 400, message: 'Verification code has expired. Please request a new code.' };
  }

  if ((record.attempts || 0) >= MAX_OTP_ATTEMPTS) {
    delete state.resetRequests[emailKey];
    saveAuthState(state);
    return { ok: false, status: 429, message: 'Too many incorrect code attempts. Please request a new code.' };
  }

  const candidateHash = hashOpaqueToken(`${emailKey}:${code}`);
  if (!constantTimeEqual(candidateHash, record.codeHash)) {
    record.attempts = (record.attempts || 0) + 1;
    state.resetRequests[emailKey] = record;
    saveAuthState(state);
    return {
      ok: false,
      status: 400,
      message: `Invalid verification code (${Math.max(0, MAX_OTP_ATTEMPTS - record.attempts)} attempts remaining).`,
    };
  }

  const resetSessionToken = crypto.randomBytes(32).toString('hex');
  record.resetSessionTokenHash = hashOpaqueToken(`${emailKey}:${resetSessionToken}`);
  record.resetSessionExpiresAt = now + RESET_SESSION_TTL_MS;
  state.resetRequests[emailKey] = record;
  saveAuthState(state);

  return { ok: true, resetSessionToken };
};

export const consumePasswordResetCredential = (account, { code, resetSessionToken }) => {
  const emailKey = normalizeIdentifier(account.email || account.username);
  const state = loadAuthState();
  const record = state.resetRequests[emailKey];
  const now = Date.now();

  if (!record) {
    return { ok: false, status: 400, message: 'Reset session expired or invalid. Please start again.' };
  }

  // Path 1: Valid resetSessionToken issued after /verify-reset-code
  if (resetSessionToken && record.resetSessionTokenHash) {
    if (!record.resetSessionExpiresAt || record.resetSessionExpiresAt <= now) {
      delete state.resetRequests[emailKey];
      saveAuthState(state);
      return { ok: false, status: 400, message: 'Reset session has expired. Please request a new code.' };
    }
    const candidateSessionHash = hashOpaqueToken(`${emailKey}:${String(resetSessionToken).trim()}`);
    if (constantTimeEqual(candidateSessionHash, record.resetSessionTokenHash)) {
      delete state.resetRequests[emailKey];
      saveAuthState(state);
      return { ok: true };
    }
    return { ok: false, status: 400, message: 'Invalid reset session token.' };
  }

  // Path 2: Direct 6-digit OTP verification during single-step reset submission
  if (code) {
    const cleanCode = String(code).trim();
    if (!/^\d{6}$/.test(cleanCode) || record.expiresAt <= now) {
      return { ok: false, status: 400, message: 'Verification code is invalid or expired.' };
    }
    if ((record.attempts || 0) >= MAX_OTP_ATTEMPTS) {
      delete state.resetRequests[emailKey];
      saveAuthState(state);
      return { ok: false, status: 429, message: 'Too many incorrect code attempts. Request a new code.' };
    }
    const candidateHash = hashOpaqueToken(`${emailKey}:${cleanCode}`);
    if (!constantTimeEqual(candidateHash, record.codeHash)) {
      record.attempts = (record.attempts || 0) + 1;
      state.resetRequests[emailKey] = record;
      saveAuthState(state);
      return { ok: false, status: 400, message: 'Invalid verification code.' };
    }
    delete state.resetRequests[emailKey];
    saveAuthState(state);
    return { ok: true };
  }

  return { ok: false, status: 400, message: 'Verification code or reset session token is required.' };
};

export const maskEmailAddress = (email = '') => {
  const clean = String(email || '').trim();
  const atIndex = clean.indexOf('@');
  if (atIndex <= 1) return clean;
  const local = clean.slice(0, atIndex);
  const domain = clean.slice(atIndex + 1);
  const visibleStart = local.slice(0, Math.min(2, local.length));
  const maskedLocal = `${visibleStart}${'*'.repeat(Math.max(2, local.length - visibleStart.length))}`;
  return `${maskedLocal}@${domain}`;
};
