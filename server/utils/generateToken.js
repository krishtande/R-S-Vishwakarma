import jwt from 'jsonwebtoken';
import { getJwtSecret } from './jwtSecret.js';

export const JWT_ISSUER = 'rs-vishwakarma-admin';

const generateToken = (userOrId, extra = {}) => {
  const { rememberMe = false, ...restExtra } = extra || {};

  const payload =
    typeof userOrId === 'object' && userOrId !== null
      ? {
          id: String(userOrId._id || userOrId.id),
          username: userOrId.username || userOrId.email || 'admin',
          email: userOrId.email || '',
          role: 'admin',
          type: 'admin_session',
          ...restExtra,
        }
      : {
          id: String(userOrId),
          role: 'admin',
          type: 'admin_session',
          ...restExtra,
        };

  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: rememberMe ? '7d' : (process.env.JWT_EXPIRES_IN || '12h'),
    issuer: JWT_ISSUER,
    algorithm: 'HS256',
  });
};

export default generateToken;
