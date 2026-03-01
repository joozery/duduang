import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../src/models/User.model.js';
import Advisor from '../src/models/Advisor.model.js';
import Booking from '../src/models/Booking.model.js';
import ChatMessage from '../src/models/ChatMessage.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const checkBooking = async (bookingId) => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const booking = await Booking.findById(bookingId)
            .populate('user', 'name email')
            .populate('advisor', 'displayName');

        if (!booking) {
            console.log(`❌ Booking not found: ${bookingId}`);
            process.exit(1);
        }

        console.log('\n========== Booking Info ==========');
        console.log(`ID: ${booking._id}`);
        console.log(`User: ${booking.user?.name} (${booking.user?.email})`);
        console.log(`Advisor: ${booking.advisor?.displayName}`);
        console.log(`Status: ${booking.status}`);
        console.log(`Method: ${booking.method}`);
        console.log(`Created: ${booking.createdAt}`);
        console.log('==================================\n');

        const messages = await ChatMessage.find({ booking: bookingId });
        console.log(`Messages: ${messages.length} messages found`);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

const bookingId = process.argv[2] || '695d43f557fc5c18e7b83097';
checkBooking(bookingId);
