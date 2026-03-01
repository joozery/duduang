import Payment from '../models/Payment.model.js';
import Booking from '../models/Booking.model.js';
import User from '../models/User.model.js';
import Advisor from '../models/Advisor.model.js';
import WithdrawalRequest from '../models/WithdrawalRequest.model.js';

// @desc    Get dashboard reports summary
// @route   GET /api/reports/summary
// @access  Private (Admin)
export const getReportSummary = async (req, res) => {
    try {
        // 1. Total Income from Credit Top-ups (Completed Payments)
        const paymentStats = await Payment.aggregate([
            { $match: { status: 'completed' } },
            {
                $group: {
                    _id: null,
                    totalAmount: { $sum: '$amount' }, // ยอดเงินจริงที่เติมเข้ามา
                    totalCredits: { $sum: '$credits' }, // เครดิตที่ให้ไป
                    count: { $sum: 1 }
                }
            }
        ]);

        // 2. Total Usage (Booking completed) - รายได้หมอดู + Platform Fee (ถ้ามี)
        const bookingStats = await Booking.aggregate([
            { $match: { status: 'completed' } },
            {
                $group: {
                    _id: null,
                    totalUsageValue: { $sum: '$price' }, // มูลค่าการใช้งาน (เครดิต)
                    count: { $sum: 1 }
                }
            }
        ]);

        // 3. Current User Credits (Liability) - เครดิตคงค้างในระบบที่ยังไม่ได้ใช้
        const userCreditStats = await User.aggregate([
            {
                $group: {
                    _id: null,
                    totalOutstandingCredits: { $sum: '$credits' }
                }
            }
        ]);

        // 4. Monthly Payment Stats (Last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyPayments = await Payment.aggregate([
            {
                $match: {
                    status: 'completed',
                    createdAt: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: {
                        month: { $month: '$createdAt' },
                        year: { $year: '$createdAt' }
                    },
                    amount: { $sum: '$amount' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        // 5. User & Advisor Counts
        const userCount = await User.countDocuments({ role: 'user' });
        const advisorCount = await Advisor.countDocuments();
        const onlineAdvisorCount = await Advisor.countDocuments({ isOnline: true });

        // 6. Detailed Time-based Stats (Day, Month, Year)
        const now = new Date();
        const startOfDay = new Date(now.setHours(0, 0, 0, 0));
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);

        const getPeriodStats = async (startDate) => {
            const stats = await Booking.aggregate([
                {
                    $match: {
                        status: 'completed',
                        updatedAt: { $gte: startDate }
                    }
                },
                {
                    $group: {
                        _id: null,
                        revenue: { $sum: '$price' },
                        count: { $sum: 1 }
                    }
                }
            ]);
            return stats[0] || { revenue: 0, count: 0 };
        };

        const dayStats = await getPeriodStats(startOfDay);
        const monthStats = await getPeriodStats(startOfMonth);
        const yearStats = await getPeriodStats(startOfYear);

        // 7. Withdrawal Stats
        const withdrawalStats = await WithdrawalRequest.aggregate([
            { $match: { status: 'approved' } },
            {
                $group: {
                    _id: null,
                    totalApprovedWithdrawals: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            }
        ]);

        const pendingWithdrawals = await WithdrawalRequest.countDocuments({ status: 'pending' });

        res.json({
            success: true,
            data: {
                totalRevenue: paymentStats[0]?.totalAmount || 0,
                userCount,
                advisorCount,
                onlineAdvisorCount,
                totalTransactions: paymentStats[0]?.count || 0,
                totalCreditsSold: paymentStats[0]?.totalCredits || 0,

                totalUsageValue: bookingStats[0]?.totalUsageValue || 0,
                totalBookings: bookingStats[0]?.count || 0,

                dayStats,
                monthStats,
                yearStats,

                totalOutstandingCredits: userCreditStats[0]?.totalOutstandingCredits || 0,

                totalApprovedWithdrawals: withdrawalStats[0]?.totalApprovedWithdrawals || 0,
                totalWithdrawalCount: withdrawalStats[0]?.count || 0,
                pendingWithdrawals,

                monthlyStats: monthlyPayments.map(item => ({
                    date: `${item._id.month}/${item._id.year}`,
                    amount: item.amount
                }))
            }
        });

    } catch (error) {
        console.error('Report Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get recent transactions (top-ups)
// @route   GET /api/reports/transactions
// @access  Private (Admin)
export const getRecentTransactions = async (req, res) => {
    try {
        const transactions = await Payment.find({ status: 'completed' })
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('user', 'name email avatar');

        res.json({
            success: true,
            data: transactions
        });
    } catch (error) {
        console.error('Error fetching transactions:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
