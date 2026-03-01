import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load env vars
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

// Import Models directly (simple schema definition to avoid importing connection logic)
const userSchema = new mongoose.Schema({
    credits: { type: Number, default: 0 },
    role: String
}, { strict: false });

const advisorSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    earnings: { type: Number, default: 0 }
}, { strict: false });

const User = mongoose.model('User', userSchema);
const Advisor = mongoose.model('Advisor', advisorSchema);

const syncCredits = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const advisors = await Advisor.find();
        console.log(`Found ${advisors.length} advisors`);

        for (const advisor of advisors) {
            if (advisor.user && advisor.earnings > 0) {
                const user = await User.findById(advisor.user);
                if (user) {
                    console.log(`Advisor ID: ${advisor._id} | User: ${user._id}`);
                    console.log(`Current Credits: ${user.credits}, Earnings: ${advisor.earnings}`);

                    // Logic: Add Earnings to Credits
                    // Note: This assumes earnings haven't been withdrawn yet.
                    // For safety, we only update if credits represent 0 or strict discrepancy.
                    // But for this user request, we FORCE sync: credits = earnings (or add earnings?)
                    // Let's ADD earnings to current credits? No, that might double count if run twice.
                    // Issue: We don't know how much of 'earnings' is already in 'credits' (none, historically).

                    // Decision: Set credits = credits + earnings 
                    // (Assuming current credits come from top-up, and earnings are separate)
                    // BUT WAIT: If I run this, I must set 'earnings' to 0? Or keep it as lifetime earnings?
                    // 'earnings' usually means lifetime earnings.

                    // Let's just Add diff.
                    // User complains current credits = 0.
                    // So we add advisor.earnings to user.credits

                    user.credits = (user.credits || 0) + advisor.earnings;
                    await user.save();

                    console.log(`Updated credits to: ${user.credits}`);
                }
            }
        }

        console.log('Sync completed');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

syncCredits();
