import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import connectDB from './config/database.js';

// Routes
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import advisorRoutes from './routes/advisor.routes.js';
import bookingRoutes from './routes/booking.routes.js';
import reviewRoutes from './routes/review.routes.js';
import articleRoutes from './routes/article.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import creditSettingsRoutes from './routes/creditSettings.routes.js';
import quickQuestionRoutes from './routes/quickQuestion.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import siteSettingRoutes from './routes/siteSetting.routes.js';
import broadcastRoutes from './routes/broadcast.routes.js';
import reportRoutes from './routes/report.routes.js';
import specialtyRoutes from './routes/specialty.routes.js';
import chatMessageRoutes from './routes/chatMessage.routes.js';
import bannerRoutes from './routes/banner.routes.js';
import withdrawalRoutes from './routes/withdrawal.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import advisorRankRoutes from './routes/advisorRank.routes.js';
// import QuickQuestion from './models/QuickQuestion.model.js'; // Moved back to bottom

// Load env vars
dotenv.config();

// Connect to database with retry logic
const connectWithRetry = async () => {
    try {
        await connectDB();
    } catch (error) {
        console.error('❌ Failed to connect to MongoDB, retrying in 5 seconds...');
        setTimeout(connectWithRetry, 5000);
    }
};

connectWithRetry();

const app = express();

// DEBUG: Log all requests
app.use((req, res, next) => {
    console.log(`📡 [${req.method}] ${req.url} | Origin: ${req.headers.origin}`);
    next();
});

// Middleware
// Configure helmet to allow CORS
// Middleware
// (Removed helmet here, it is applied after CORS)

const defaultAllowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://xn--24-3qi3ca8iof.com',
    'https://www.xn--24-3qi3ca8iof.com',
    'https://ดูดวง24.com',
    'https://www.ดูดวง24.com'
];

const envAllowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
    : [];

// Middleware
// 1. Manually set CORS headers for Preflight (OPTIONS) - Force allow everything
app.use((req, res, next) => {
    const origin = req.headers.origin;

    // Allow all origins reflection
    if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    } else {
        res.setHeader('Access-Control-Allow-Origin', '*');
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin, Access-Control-Allow-Headers');
    res.setHeader('Access-Control-Allow-Credentials', 'true');

    // Handle OPTIONS immediately and return
    if (req.method === 'OPTIONS') {
        console.log('⚡ Handling OPTIONS preflight immediately');
        return res.sendStatus(200);
    }
    next();
});

// 2. Use cors package as backup/standard handler
app.use(cors({
    origin: true,
    credentials: true
}));

const allowedOrigins = [...new Set([...defaultAllowedOrigins, ...envAllowedOrigins])];

// 3. Helmet (Temporarily Disabled for Debugging)
// app.use(helmet({
//     crossOriginResourcePolicy: { policy: "cross-origin" },
//     crossOriginEmbedderPolicy: false,
//     crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" } // Allow Google Login Popup
// }));

app.use(morgan('dev'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/advisors', advisorRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/credit-settings', creditSettingsRoutes);
app.use('/api/quick-questions', quickQuestionRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/site-settings', siteSettingRoutes);
app.use('/api/broadcasts', broadcastRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/specialties', specialtyRoutes);
app.use('/api/chat-messages', chatMessageRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/withdrawals', withdrawalRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/advisor-ranks', advisorRankRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV}`);
});

// Initialize Socket.io
import { initializeSocket } from './socket.js';
initializeSocket(server);

// Scheduled task: Auto-close pending closures
import { startAutoCloseCron } from './cron/autoClose.cron.js';
startAutoCloseCron();

// Scheduled task: Auto-cancel unanswered calls after 1 minute
import Booking from './models/Booking.model.js';
import User from './models/User.model.js';

const autoCancelUnansweredCalls = async () => {
    try {
        const threeMinutesAgo = new Date(Date.now() - 3 * 60 * 1000);

        // Find bookings that are in-progress but not yet answered and are older than 3 minutes
        // We exclude 'chat' from this aggressive timeout as chat service patterns are slower
        const unansweredBookings = await Booking.find({
            status: 'in-progress',
            isAnswered: false,
            method: { $ne: 'chat' },
            createdAt: { $lte: threeMinutesAgo }
        });

        if (unansweredBookings.length > 0) {
            console.log(`⏳ Found ${unansweredBookings.length} unanswered bookings to auto-cancel...`);

            for (const booking of unansweredBookings) {
                // Always refund as deduction is now upfront for all services
                const user = await User.findById(booking.user);
                if (user) {
                    user.credits += booking.price;
                    await user.save();
                    console.log(`💰 Refunded ${booking.price} credits to user ${user.email} for unanswered session.`);
                }

                booking.status = 'cancelled';
                booking.cancelReason = 'ไม่มีการตอบรับจากหมอดู (System Timeout 1 Min)';
                await booking.save();
                console.log(`✅ Auto-cancelled unanswered booking: ${booking._id}`);
            }
        }
    } catch (error) {
        console.error('❌ Error in auto-cancel unanswered calls:', error);
    }
};

// Also run every 30 seconds
setInterval(autoCancelUnansweredCalls, 30 * 1000);
autoCancelUnansweredCalls();

export default app;
