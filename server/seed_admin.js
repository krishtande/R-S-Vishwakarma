import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';

// Load env vars
dotenv.config();

// Connect to DB
await connectDB();

const seedAdmin = async () => {
    try {
        const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
        const adminPassword = process.env.ADMIN_PASSWORD || '';

        if (!adminEmail || !adminPassword) {
            console.error('Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables.');
            process.exit(1);
        }

        const adminExists = await User.findOne({ email: adminEmail });

        if (adminExists) {
            console.log('Admin user already exists.');
            process.exit(0);
        }

        await User.create({
            name: 'Admin User',
            email: adminEmail,
            password: adminPassword,
            role: 'admin'
        });

        console.log(`Admin user created successfully for ${adminEmail}.`);
        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin user:', error);
        process.exit(1);
    }
};

seedAdmin();
