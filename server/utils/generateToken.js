import jwt from 'jsonwebtoken';
import { getJwtSecret } from './jwtSecret.js';

export const JWT_ISSUER = 'rs-vishwakarma-admin';

const generateToken = (userOrId, extra = {}) => {
  const payload =
    typeof userOrId === 'object' && userOrId !== null
      ? {
          id: String(userOrId._id || userOrId.id),
          username: userOrId.username || userOrId.email || 'admin',
          role: 'admin',
          type: 'admin_session',
          ...extra,
        }
      : {
          id: String(userOrId),
          role: 'admin',
          type: 'admin_session',
          ...extra,
        };

  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '12h',
    issuer: JWT_ISSUER,
    algorithm: 'HS256',
  });
};

export default generateToken;
