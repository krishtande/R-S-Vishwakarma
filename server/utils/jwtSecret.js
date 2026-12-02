import crypto from 'crypto';

let ephemeralDevSecret = null;
let warnedMissingSecret = false;

/**
 * Resolves JWT signing/verification secret strictly from `process.env.JWT_SECRET`.
 * Uses a per-process CSPRNG secret only in non-production environments when unset.
 */
export const getJwtSecret = () => {
    const configured = (process.env.JWT_SECRET || '').trim();
    if (configured) {
        return configured;
    }

    if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET environment variable must be configured in production.');
    }

    if (!ephemeralDevSecret) {
        ephemeralDevSecret = crypto.randomBytes(32).toString('hex');
    }
    if (!warnedMissingSecret) {
        warnedMissingSecret = true;
        console.warn('Security Notice: JWT_SECRET not set in server/.env. Using ephemeral dev secret for this process.');
    }
    return ephemeralDevSecret;
};
