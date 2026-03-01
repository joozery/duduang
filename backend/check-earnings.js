
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

import Advisor from './src/models/Advisor.model.js';
import User from './src/models/User.model.js';
import Booking from './src/models/Booking.model.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/duduang_db';

async function checkAdvisorEarnings() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // 1. Find the latest booking that is completed
        const latestBooking = await Booking.findOne({ status: 'completed' })
            .sort({ updatedAt: -1 })
            .populate('advisor')
            .populate('user');

        if (!latestBooking) {
            console.log('❌ No completed bookings found.');
            return;
        }

        console.log('\n📅 Latest Completed Booking:');
        console.log(`- ID: ${latestBooking._id}`);
        console.log(`- Status: ${latestBooking.status}`);
        console.log(`- Price: ${latestBooking.price}`);
        console.log(`- Method: ${latestBooking.method}`);
        console.log(`- Updated At: ${latestBooking.updatedAt}`);

        // 2. Check the advisor associated with this booking
        const advisor = latestBooking.advisor;
        if (!advisor) {
            console.log('❌ Advisor not found for this booking.');
            return;
        }

        console.log('\n👤 Advisor Details:');
        console.log(`- Name: ${advisor.displayName}`);
        console.log(`- ID: ${advisor._id}`);
        console.log(`- Total Earnings: ${advisor.earnings}`);
        console.log(`- Total Sessions: ${advisor.totalSessions}`);

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Disconnected');
    }
}

checkAdvisorEarnings();
