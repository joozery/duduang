import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env
dotenv.config({ path: path.join(__dirname, '../.env') });

import User from './models/User.model.js';
import Booking from './models/Booking.model.js';
import QuickQuestion from './models/QuickQuestion.model.js';

async function checkAndClearUserCases(email) {
    try {
        if (!process.env.MONGODB_URI) {
            console.error('MONGODB_URI not found in environment');
            return;
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const user = await User.findOne({ email });
        if (!user) {
            console.log(`User with email ${email} not found`);
            const allUsers = await User.find({}, 'email').limit(5);
            console.log('Available emails (first 5):', allUsers.map(u => u.email));
            return;
        }

        console.log(`Found User: ${user.name || user.fullname} (${user._id})`);

        // Check active bookings
        const activeBookings = await Booking.find({
            user: user._id,
            status: { $in: ['in-progress', 'confirmed', 'pending_closure'] }
        });
        console.log(`Found ${activeBookings.length} active bookings`);

        if (activeBookings.length > 0) {
            const bookingUpdate = await Booking.updateMany(
                { user: user._id, status: { $in: ['in-progress', 'confirmed', 'pending_closure'] } },
                { $set: { status: 'completed', completedAt: new Date() } }
            );
            console.log(`Updated ${bookingUpdate.modifiedCount} bookings to completed`);
        }

        // Check active QuickQuestions
        const activeQQs = await QuickQuestion.find({
            user: user._id,
            status: { $in: ['pending', 'answered', 'pending_closure'] }
        });
        console.log(`Found ${activeQQs.length} active quick questions`);

        if (activeQQs.length > 0) {
            const quickQuestionUpdate = await QuickQuestion.updateMany(
                { user: user._id, status: { $in: ['pending', 'answered', 'pending_closure'] } },
                { $set: { status: 'closed', closedAt: new Date(), closedBy: 'manual_fix' } }
            );
            console.log(`Updated ${quickQuestionUpdate.modifiedCount} quick questions to closed`);
        }

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (error) {
        console.error('Error:', error);
    }
}

const email = 'wooyoumarketing@gmail.com';
checkAndClearUserCases(email);
