import cron from 'node-cron';
import QuickQuestion from '../models/QuickQuestion.model.js';
import Booking from '../models/Booking.model.js';

// Run every hour
export const startAutoCloseCron = () => {
    // Schedule task to run every hour at minute 0
    cron.schedule('0 * * * *', async () => {
        console.log('⏰ Running auto-close cron job...');

        try {
            // Find quick questions that are pending_closure for more than 24 hours
            const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

            const expiredQuestions = await QuickQuestion.find({
                status: 'pending_closure',
                closureRequestedAt: { $lt: twentyFourHoursAgo }
            });

            console.log(`📊 Found ${expiredQuestions.length} expired pending_closure questions`);

            for (const question of expiredQuestions) {
                // Update question status
                question.status = 'closed';
                question.closedAt = new Date();
                question.closedBy = 'system'; // Identify as system auto-close
                await question.save();

                // Update associated booking status
                if (question.booking) {
                    await Booking.findByIdAndUpdate(question.booking, {
                        status: 'closed'
                    });
                }

                console.log(`✅ Auto-closed QuickQuestion ${question._id}`);
            }

            // Find bookings that are pending_closure for more than 24 hours
            const expiredBookings = await Booking.find({
                status: 'pending_closure',
                closureRequestedAt: { $lt: twentyFourHoursAgo }
            });

            console.log(`📊 Found ${expiredBookings.length} expired pending_closure bookings`);

            for (const booking of expiredBookings) {
                booking.status = 'completed';
                booking.completedAt = new Date();
                await booking.save();

                // Add earnings to advisor
                const { default: Advisor } = await import('../models/Advisor.model.js');
                const { default: User } = await import('../models/User.model.js');
                const advisor = await Advisor.findById(booking.advisor);
                if (advisor) {
                    advisor.earnings = (advisor.earnings || 0) + booking.price;
                    advisor.credits = (advisor.credits || 0) + booking.price;
                    advisor.currentBalance = (advisor.currentBalance || 0) + booking.price;
                    advisor.totalSessions = (advisor.totalSessions || 0) + 1;
                    await advisor.save();

                    const advisorUser = await User.findById(advisor.user);
                    if (advisorUser) {
                        advisorUser.credits = (advisorUser.credits || 0) + booking.price;
                        await advisorUser.save();
                    }
                }

                console.log(`✅ Auto-completed Booking ${booking._id}`);
            }

        } catch (error) {
            console.error('❌ Error in auto-close cron job:', error);
        }
    });

    console.log('✅ Auto-close cron job scheduled (Runs every hour)');
};
