import mongoose from 'mongoose';
import Booking from './src/models/Booking.model.js';
import Advisor from './src/models/Advisor.model.js';
import User from './src/models/User.model.js';

const MONGODB_URI = 'mongodb+srv://jinjuudev_db_user:KpzowHQobYxs4jcL@dudang.dcxxpwu.mongodb.net/dudung?retryWrites=true&w=majority';

async function checkBooking() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const bookingId = '696b834fedb8833033d13237';
        const booking = await Booking.findById(bookingId).populate('advisor');

        console.log('\n📋 Booking Details:');
        console.log(JSON.stringify(booking, null, 2));

        if (booking) {
            const advisorUser = await User.findById(booking.advisor.user);
            console.log('\n👤 Advisor User Details:');
            console.log(JSON.stringify(advisorUser, null, 2));
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

checkBooking();
