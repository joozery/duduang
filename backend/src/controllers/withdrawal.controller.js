import WithdrawalRequest from '../models/WithdrawalRequest.model.js';
import User from '../models/User.model.js';
import Advisor from '../models/Advisor.model.js';
import CreditSettings from '../models/CreditSettings.model.js';
import AdvisorRank from '../models/AdvisorRank.model.js';
import Booking from '../models/Booking.model.js';

// Request Withdrawal
export const requestWithdrawal = async (req, res) => {
    try {
        const userId = req.user._id;
        const { amount, bankDetails } = req.body;

        if (amount <= 0) {
            return res.status(400).json({ success: false, message: 'จำนวนเงินต้องมากกว่า 0' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'ไม่พบผู้ใช้งาน' });
        }

        if ((user.credits || 0) < amount) {
            return res.status(400).json({ success: false, message: 'เครดิตคงเหลือไม่เพียงพอ' });
        }

        // Find associated advisor to link and update bank details
        const advisor = await Advisor.findOne({ user: userId });
        if (!advisor) {
            return res.status(404).json({ success: false, message: 'ไม่พบข้อมูลหมอดู' });
        }

        // Update bank details for future use
        if (bankDetails) {
            advisor.bankDetails = bankDetails;
            await advisor.save();
        }

        // Deduct credits
        user.credits -= amount;
        await user.save();

        // Get Credit Settings for Exchange Rate
        const settings = await CreditSettings.getActiveSettings();
        const creditsPerBaht = settings?.creditsPerBaht || 1;

        // Calculate revenueShare from current rank settings in DB
        const totalSessions = await Booking.countDocuments({ advisor: advisor._id, status: 'completed' });
        const dbRanks = await AdvisorRank.find().sort({ level: 1 });
        let revenueShare = advisor.revenueShare || 60;
        if (dbRanks.length > 0) {
            let matchedRank = dbRanks[0];
            for (let i = dbRanks.length - 1; i >= 0; i--) {
                if (totalSessions >= (dbRanks[i].requiredSessions || 0)) {
                    matchedRank = dbRanks[i];
                    break;
                }
            }
            revenueShare = matchedRank.revenueShare;
            // Sync back to advisor model if changed
            if (advisor.revenueShare !== revenueShare || advisor.rank !== matchedRank.name) {
                advisor.revenueShare = revenueShare;
                advisor.rank = matchedRank.name;
                await advisor.save();
            }
        }

        const baseBahtValue = amount / creditsPerBaht;
        const netAmount = Math.floor(baseBahtValue * (revenueShare / 100));

        // Create Request
        const withdrawal = await WithdrawalRequest.create({
            advisor: advisor._id,
            amount,
            netAmount,
            revenueShare,
            exchangeRate: creditsPerBaht,
            bankDetails: bankDetails || advisor.bankDetails,
            status: 'pending'
        });

        res.status(201).json({
            success: true,
            message: 'ส่งคำขอถอนเงินเรียบร้อยแล้ว',
            data: withdrawal
        });

    } catch (error) {
        console.error('Error requesting withdrawal:', error);
        res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการส่งคำขอ' });
    }
};

// Get My Withdrawals (Advisor)
export const getMyWithdrawals = async (req, res) => {
    try {
        const advisor = await Advisor.findOne({ user: req.user._id });
        if (!advisor) {
            return res.status(404).json({ success: false, message: 'ไม่พบข้อมูลหมอดู' });
        }

        const withdrawals = await WithdrawalRequest.find({ advisor: advisor._id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: withdrawals
        });
    } catch (error) {
        console.error('Error getting withdrawals:', error);
        res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
    }
};

// Get All Withdrawals (Admin)
export const getAllWithdrawals = async (req, res) => {
    try {
        // filter by status if query param exists
        const { status } = req.query;
        const filter = status ? { status } : {};

        const withdrawals = await WithdrawalRequest.find(filter)
            .populate({
                path: 'advisor',
                select: 'displayName user earnings totalSessions idCardUrl selfieWithIdCardUrl',
                populate: {
                    path: 'user',
                    select: 'name email avatar credits' // Show current credits too
                }
            })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: withdrawals
        });
    } catch (error) {
        console.error('Error getting all withdrawals:', error);
        res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
    }
};

// Approve Withdrawal (Admin)
export const approveWithdrawal = async (req, res) => {
    try {
        const { id } = req.params;
        const { slipUrl, adminNote } = req.body;

        const withdrawal = await WithdrawalRequest.findById(id);
        if (!withdrawal) {
            return res.status(404).json({ success: false, message: 'ไม่พบรายการ' });
        }

        if (withdrawal.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'รายการนี้ถูกดำเนินการไปแล้ว' });
        }

        withdrawal.status = 'approved';
        withdrawal.processedBy = req.user._id;
        withdrawal.processedAt = new Date();
        if (slipUrl) withdrawal.slipUrl = slipUrl;
        if (adminNote) withdrawal.adminNote = adminNote;

        await withdrawal.save();

        res.json({
            success: true,
            message: 'อนุมัติการถอนเงินเรียบร้อยแล้ว',
            data: withdrawal
        });
    } catch (error) {
        console.error('Error approving withdrawal:', error);
        res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการอนุมัติ' });
    }
};

// Reject Withdrawal (Admin)
export const rejectWithdrawal = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        const withdrawal = await WithdrawalRequest.findById(id).populate('advisor');
        if (!withdrawal) {
            return res.status(404).json({ success: false, message: 'ไม่พบรายการ' });
        }

        if (withdrawal.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'รายการนี้ถูกดำเนินการไปแล้ว' });
        }

        // Refund credits to User
        if (withdrawal.advisor && withdrawal.advisor.user) {
            const user = await User.findById(withdrawal.advisor.user);
            if (user) {
                user.credits = (user.credits || 0) + withdrawal.amount;
                await user.save();
            }
        }

        withdrawal.status = 'rejected';
        withdrawal.processedBy = req.user._id;
        withdrawal.processedAt = new Date();
        withdrawal.adminNote = reason;

        await withdrawal.save();

        res.json({
            success: true,
            message: 'ปฏิเสธการถอนเงินและคืนเครดิตเรียบร้อยแล้ว',
            data: withdrawal
        });
    } catch (error) {
        console.error('Error rejecting withdrawal:', error);
        res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการปฏิเสธ' });
    }
};
