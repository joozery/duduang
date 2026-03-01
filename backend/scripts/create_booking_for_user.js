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

const listUsers = async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('\n📋 Available Users:\n');
    const users = await User.find().select('email name role').limit(20).sort({ createdAt: -1 });
    users.forEach((u, i) => console.log(`${i + 1}. ${u.email} - ${u.name} [${u.role}]`));
    console.log('\n💡 Usage: node backend/scripts/create_booking_for_user.js <email>');
    console.log('Example: node backend/scripts/create_booking_for_user.js ' + (users[0]?.email || 'user@example.com'));
    process.exit(0);
};

const createBookingForUser = async (userEmail) => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const user = await User.findOne({ email: userEmail });
        if (!user) {
            console.log(`❌ User not found: ${userEmail}`);
            await listUsers();
            return;
        }

        const advisor = await Advisor.findOne().populate('user');
        if (!advisor) {
            console.log('❌ No advisor found.');
            process.exit(1);
        }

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

        console.log('\n========== ✅ Booking Created ==========');
        console.log(`Booking ID: ${booking._id}`);
        console.log(`User: ${user.name} (${user.email})`);
        console.log(`Advisor: ${advisor.displayName}`);
        console.log('==========================================');
        console.log(`\n🔗 URL: https://xn--24-3qi3ca8iof.com/chat/${booking._id}`);
        console.log(`\n✅ Login ด้วย: ${user.email} แล้วเข้า URL ด้านบน\n`);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

const email = process.argv[2];
if (!email) {
    listUsers();
} else {
    createBookingForUser(email);
}
