
import axios from 'axios';
import Payment from '../models/Payment.model.js';
import User from '../models/User.model.js';
import CreditSettings from '../models/CreditSettings.model.js';
import { v4 as uuidv4 } from 'uuid';

// Configuration
const RABBIT_API_URL = process.env.RABBIT_API_URL || 'https://api.pgw.rabbit.co.th/api/v1'; // Production URL
const RABBIT_MERCHANT_ID = process.env.RABBIT_MERCHANT_ID;
const RABBIT_API_KEY = process.env.RABBIT_API_KEY;
const RABBIT_SECRET_KEY = process.env.RABBIT_SECRET_KEY;

// @desc    Initiate a payment
// @route   POST /api/payments/create
// @access  Private
export const createPayment = async (req, res) => {
    try {
        const { amount } = req.body;
        const userId = req.user._id;

        if (!amount) {
            return res.status(400).json({
                success: false,
                message: 'กรุณาระบุจำนวนเงิน'
            });
        }

        // Calculate credits based on current settings
        const settings = await CreditSettings.getActiveSettings();
        const creditCalculation = settings.calculateCredits(amount);
        const totalCredits = creditCalculation.totalCredits;

        const orderId = `ORDER-${Date.now()}-${uuidv4().substring(0, 8)}`;

        // Create pending payment record
        const payment = await Payment.create({
            user: userId,
            amount,
            credits: totalCredits,
            orderId,
            status: 'pending'
        });

        // Prepare Rabbit Payment Payload
        // Note: This is a GENERIC implementation. You must adjust fields according to actual Rabbit Documentation.
        // Hardcoded production URL to ensure validity (Rabbit might reject localhost)
        const redirectUrl = 'https://xn--24-3qi3ca8iof.com/payment-success';

        const payload = {
            amount: amount * 100, // Amount in satang (cents)
            currency: 'THB',
            localId: payment._id.toString(), // Doc uses localId
            redirectUrl: redirectUrl,
            locale: 'th_TH'
        };

        // Call Rabbit API
        // Using X-API-Key as Authorization triggers AWS Signature check on this specific endpoint
        console.log('RABBIT: Sending request to', `${RABBIT_API_URL}/transactions`);

        // Endpoint updated to /public/v2/transactions based on documentation
        console.log('RABBIT: Sending request to', `${RABBIT_API_URL.replace('/api/v1', '')}/public/v2/transactions`);

        const rabbitResponse = await axios.post(`${RABBIT_API_URL.replace('/api/v1', '')}/public/v2/transactions`, payload, {
            headers: {
                'Authorization': RABBIT_API_KEY, // Try No-Bearer first as per /public webhook example
                'Content-Type': 'application/json'
            }
        });

        console.log('RABBIT: Success', rabbitResponse.data);

        // Use real response
        const paymentUrl = rabbitResponse.data.url; // Doc says field is 'url'
        const transactionId = rabbitResponse.data.id; // Adjust field based on actual response

        // Update payment with transaction ID
        payment.transactionId = transactionId;
        payment.paymentUrl = paymentUrl;
        await payment.save();

        res.json({
            success: true,
            data: {
                paymentUrl: paymentUrl,
                orderId: orderId
            }
        });

    } catch (error) {
        console.error('Error creating payment:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการสร้างรายการชำระเงิน'
        });
    }
};

// @desc    Handle Payment Webhook
// @route   POST /api/payments/webhook
// @access  Public
export const handleWebhook = async (req, res) => {
    try {
        // Rabbit V2 payload typically sends localId (our orderId) and state (e.g., CONFIRMED)
        const { orderId, localId, status, state, transactionId } = req.body;

        console.log('Payment Webhook Received:', JSON.stringify(req.body, null, 2));

        // Use localId if orderId is missing (Rabbit V2 uses localId)
        const targetOrderId = orderId || localId;

        // Try to find payment - localId might be MongoDB _id or orderId
        let payment;

        // Check if localId looks like MongoDB ObjectID (24 hex chars)
        if (targetOrderId && /^[0-9a-fA-F]{24}$/.test(targetOrderId)) {
            // Try finding by _id first
            payment = await Payment.findById(targetOrderId);
        }

        // If not found, try orderId
        if (!payment) {
            payment = await Payment.findOne({ orderId: targetOrderId });
        }

        if (!payment) {
            console.error(`Payment not found for OrderID/LocalID: ${targetOrderId}`);
            return res.status(404).json({ success: false, message: 'Payment not found' });
        }

        if (payment.status === 'completed') {
            console.log(`Payment ${targetOrderId} already processed.`);
            return res.json({ success: true, message: 'Already processed' });
        }

        // Verify Status (Rabbit V2 uses 'CONFIRMED' for success)
        const isSuccess = (status === 'success' || status === 'completed' || state === 'CONFIRMED');

        if (isSuccess) {
            payment.status = 'completed';
            payment.transactionId = transactionId || payment.transactionId;
            payment.completedAt = new Date();
            await payment.save();

            // Add credits to user
            const user = await User.findById(payment.user);
            if (user) {
                user.credits = (user.credits || 0) + payment.credits;
                await user.save();
                console.log(`✅ Added ${payment.credits} credits to user ${user._id}`);
            }
        } else {
            payment.status = 'failed';
            await payment.save();
        }

        res.json({ success: true });

    } catch (error) {
        console.error('Webhook Error:', error);
        res.status(500).json({ success: false });
    }
};

// @desc    Get user payments
// @route   GET /api/payments/history
// @access  Private
export const getPaymentHistory = async (req, res) => {
    try {
        const payments = await Payment.find({ user: req.user._id })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: payments
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Verify payment status (Active Inquiry)
// @route   POST /api/payments/verify
// @access  Private
export const verifyPayment = async (req, res) => {
    try {
        const { orderId, transactionId } = req.body;
        const userId = req.user._id;

        // Find payment
        let payment;
        if (orderId) {
            payment = await Payment.findOne({ orderId, user: userId });
        } else if (transactionId) {
            payment = await Payment.findOne({ transactionId, user: userId });
        } else {
            // Fallback: Latest pending
            payment = await Payment.findOne({ user: userId, status: 'pending' }).sort({ createdAt: -1 });
        }

        if (!payment) {
            return res.status(404).json({ success: false, message: 'ไม่พบรายการสั่งซื้อ' });
        }

        // If already completed
        if (payment.status === 'completed' || payment.status === 'success') {
            return res.json({ success: true, data: payment, message: 'ชำระเงินสำเร็จแล้ว' });
        }

        res.json({
            success: true,
            data: payment,
            status: payment.status,
            message: payment.status === 'pending' ? 'กำลังตรวจสอบยอดเงิน...' : 'ชำระเงินสำเร็จ'
        });

    } catch (error) {
        console.error('Verify error:', error);
        res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการตรวจสอบ' });
    }
};
// @desc    Get all payments (Admin)
// @route   GET /api/payments
// @access  Private/Admin
export const getAllPayments = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, status } = req.query;
        const skip = (page - 1) * limit;

        let query = {};

        if (status && status !== 'all') query.status = status;

        // Search logic
        if (search) {
            // Find users matching the search term first
            const userIds = await User.find({
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } },
                    { phone: { $regex: search, $options: 'i' } }
                ]
            }).distinct('_id');

            query.$or = [
                { orderId: { $regex: search, $options: 'i' } },
                { transactionId: { $regex: search, $options: 'i' } },
                { user: { $in: userIds } }
            ];
        }

        const payments = await Payment.find(query)
            .populate('user', 'name email avatar phone')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Payment.countDocuments(query);

        res.json({
            success: true,
            data: payments,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / limit),
                total
            }
        });
    } catch (error) {
        console.error('Get All Payments Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};
