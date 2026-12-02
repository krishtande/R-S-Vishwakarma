import jwt from 'jsonwebtoken';
import { getJwtSecret } from './jwtSecret.js';

const generateToken = (id) => {
    return jwt.sign({ id }, getJwtSecret(), {
        expiresIn: '30d',
    });
};

export default generateToken;
