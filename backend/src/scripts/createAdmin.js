import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.model.js';
import connectDB from '../config/database.js';

dotenv.config();

const createAdmin = async () => {
    try {
        await connectDB();

        // Check if user already exists
        const existingUser = await User.findOne({ email: 'zerryboy128@gmail.com' });

        if (existingUser) {
            console.log('⚠️  User already exists!');
            console.log('Updating to admin role...');

            existingUser.role = 'admin';
            existingUser.password = 'joozery1234';
            await existingUser.save();

            console.log('✅ User updated to admin successfully!');
        } else {
            // Create new admin user
            const admin = await User.create({
                name: 'Admin Zerryboy',
                email: 'zerryboy128@gmail.com',
                password: 'joozery1234',
                role: 'admin',
                credits: 10000
            });

            console.log('✅ Admin user created successfully!');
        }

        console.log('\n📝 Admin Login Credentials:');
        console.log('Email: zerryboy128@gmail.com');
        console.log('Password: joozery1234');
        console.log('Role: admin');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

createAdmin();
