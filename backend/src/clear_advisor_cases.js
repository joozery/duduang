import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env
dotenv.config({ path: path.join(__dirname, '../.env') });

import User from './models/User.model.js';
import Advisor from './models/Advisor.model.js';
import Booking from './models/Booking.model.js';
import QuickQuestion from './models/QuickQuestion.model.js';

async function clearAdvisorDashboard(email) {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const user = await User.findOne({ email });
        if (!user) {
            console.log(`User ${email} not found`);
            return;
        }

        const advisor = await Advisor.findOne({ user: user._id });
        if (!advisor) {
            console.log(`User ${email} is not an advisor`);
            return;
        }

        console.log(`Found Advisor: ${advisor.displayName} (${advisor._id})`);

        // Close bookings where this advisor is the service provider
        const bookingUpdate = await Booking.updateMany(
            { advisor: advisor._id, status: { $in: ['in-progress', 'confirmed', 'pending_closure'] } },
            { $set: { status: 'completed', completedAt: new Date() } }
        );
        console.log(`Updated ${bookingUpdate.modifiedCount} advisor bookings to completed`);

        // Close quick questions where this advisor is the service provider
        const quickQuestionUpdate = await QuickQuestion.updateMany(
            { advisor: advisor._id, status: { $in: ['pending', 'answered', 'pending_closure'] } },
            { $set: { status: 'closed', closedAt: new Date(), closedBy: 'manual_advisor_fix' } }
        );
        console.log(`Updated ${quickQuestionUpdate.modifiedCount} advisor quick questions to closed`);

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
}

clearAdvisorDashboard('wooyoumarketing@gmail.com');
