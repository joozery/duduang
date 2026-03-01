import mongoose from 'mongoose';
import Advisor from './src/models/Advisor.model.js';
import User from './src/models/User.model.js';

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/duduang';

async function syncAdvisorCredits() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Find all advisors
        const advisors = await Advisor.find({}).populate('user');

        console.log(`\n📊 Found ${advisors.length} advisors\n`);

        for (const advisor of advisors) {
            if (!advisor.user) {
                console.log(`⚠️  Advisor ${advisor._id} has no user`);
                continue;
            }

            const advisorCredits = Number(advisor.credits) || 0;
            const advisorEarnings = Number(advisor.earnings) || 0;
            const userCredits = Number(advisor.user.credits) || 0;

            console.log(`\n📊 ${advisor.displayName}:`);
            console.log(`   Advisor ID: ${advisor._id}`);
            console.log(`   User ID: ${advisor.user._id}`);
            console.log(`   Advisor Credits: ${advisorCredits}`);
            console.log(`   Advisor Earnings: ${advisorEarnings}`);
            console.log(`   User Credits: ${userCredits}`);

            // Sync advisor.credits with earnings
            if (advisorCredits !== advisorEarnings) {
                console.log(`   🔄 Updating advisor.credits from ${advisorCredits} to ${advisorEarnings}`);
                advisor.credits = advisorEarnings;
                await advisor.save();
            }

            // Sync user.credits with earnings
            if (userCredits !== advisorEarnings) {
                console.log(`   🔄 Updating user.credits from ${userCredits} to ${advisorEarnings}`);
                advisor.user.credits = advisorEarnings;
                await advisor.user.save();
                console.log(`   ✅ Synced! All credits now: ${advisorEarnings}`);
            } else {
                console.log(`   ✅ Already synced!`);
            }
        }

        console.log('\n✅ Sync completed!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

syncAdvisorCredits();
