import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import { isDbConnected } from '../config/db.js';

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const authUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        if (!isDbConnected()) {
            const adminEmail = (process.env.ADMIN_EMAIL || '').trim();
            const adminPassword = process.env.ADMIN_PASSWORD || '';

            if (!adminEmail || !adminPassword) {
                return res.status(503).json({
                    success: false,
                    message: 'Admin credentials are not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in environment variables.'
                });
            }

            if (email === adminEmail && password === adminPassword) {
                return res.json({
                    success: true,
                    _id: 'mock_admin_1',
                    name: 'Super Admin',
                    email,
                    role: 'admin',
                    token: generateToken('mock_admin_1'),
                });
            }
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const user = await User.findOne({ email }).select('+password');
        if (user && (await user.matchPassword(password))) {
            res.json({
                success: true,
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ success: false, message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Register initial admin using environment configuration
// @route   POST /api/auth/setup
// @access  Public
export const setupAdmin = async (req, res) => {
    try {
        const adminEmail = (process.env.ADMIN_EMAIL || '').trim();
        const adminPassword = process.env.ADMIN_PASSWORD || '';

        if (!adminEmail || !adminPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please set ADMIN_EMAIL and ADMIN_PASSWORD in environment variables before setup.'
            });
        }

        if (!isDbConnected()) {
            return res.status(200).json({
                success: true,
                message: 'Server is running in mock mode using configured ADMIN_EMAIL environment credentials.'
            });
        }

        const adminExists = await User.findOne({ email: adminEmail });
        if (adminExists) {
            return res.status(400).json({ success: false, message: 'Admin already exists' });
        }
        
        await User.create({
            name: 'Super Admin',
            email: adminEmail,
            password: adminPassword,
            role: 'admin'
        });
        
        res.status(201).json({
            success: true,
            message: `Admin account created for ${adminEmail}.`
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Verify active admin JWT session
// @route   GET /api/auth/verify
// @access  Private/Admin
export const verifyAdmin = async (req, res) => {
    res.json({
        success: true,
        user: req.user,
    });
};
