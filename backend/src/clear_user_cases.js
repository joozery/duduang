const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env
dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('./models/User.model');
const Booking = require('./models/Booking.model');
const QuickQuestion = require('./models/QuickQuestion.model');

async function clearUserCases(email) {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const user = await User.findOne({ email });
        if (!user) {
            console.log('User not found');
            return;
        }

        console.log(`Found User: ${user.name} (${user._id})`);

        // Update Bookings
        const bookingUpdate = await Booking.updateMany(
            { user: user._id, status: { $in: ['in-progress', 'confirmed', 'pending_closure'] } },
            { $set: { status: 'completed' } }
        );
        console.log(`Updated ${bookingUpdate.modifiedCount} bookings to completed`);

        // Update QuickQuestions
        const quickQuestionUpdate = await QuickQuestion.updateMany(
            { user: user._id, status: { $in: ['pending', 'answered', 'pending_closure'] } },
            { $set: { status: 'completed', isAnswered: true } }
        );
        console.log(`Updated ${quickQuestionUpdate.modifiedCount} quick questions to completed`);

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (error) {
        console.error('Error:', error);
    }
}

const email = 'wooyoumarketing@gmail.com';
clearUserCases(email);
