import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../src/models/User.model.js';
import Advisor from '../src/models/Advisor.model.js';
import Booking from '../src/models/Booking.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const createTestBooking = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find any user
        const user = await User.findOne({ role: { $ne: 'admin' } });
        if (!user) {
            console.log('No user found. Please create a user first.');
            process.exit(1);
        }

        // Find any advisor
        const advisor = await Advisor.findOne().populate('user');
        if (!advisor) {
            console.log('No advisor found. Please create an advisor first.');
            process.exit(1);
        }

        // Create test booking
        const booking = await Booking.create({
            user: user._id,
            advisor: advisor._id,
            service: 'ทดสอบระบบ Quick Question',
            method: 'chat',
            scheduledDate: new Date(),
            duration: 30,
            price: 0,
            status: 'in-progress'
        });

        console.log('\n========== Test Booking Created ==========');
        console.log(`Booking ID: ${booking._id}`);
        console.log(`User: ${user.name} (${user.email})`);
        console.log(`Advisor: ${advisor.displayName}`);
        console.log(`Status: ${booking.status}`);
        console.log('==========================================');
        console.log(`\n✅ Test URL: https://xn--24-3qi3ca8iof.com/chat/${booking._id}`);
        console.log('\nเข้า URL นี้แล้วจะเห็นปุ่ม "ตั้งคำถาม" ครับ!\n');

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

createTestBooking();
