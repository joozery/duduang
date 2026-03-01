import express from 'express';
import Advisor from '../models/Advisor.model.js';
import User from '../models/User.model.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { uploadMultiple, uploadSingle } from '../middleware/upload.middleware.js';
import { uploadFileToCloudinary } from '../utils/fileUpload.js';
import Booking from '../models/Booking.model.js';
import WithdrawalRequest from '../models/WithdrawalRequest.model.js';
import { sendAdvisorRegistrationEmail, sendNewAdvisorNotificationEmail, sendAdvisorApprovedEmail } from '../services/email.service.js';
import { notifyAdmins } from '../controllers/notification.controller.js';

const router = express.Router();

// Map specialty IDs to enum values
const specialtyMapping = {
    // Astrology
    'thai-astrology': 'โหราศาสตร์',
    'chinese-astrology': 'โหราศาสตร์',
    'western-astrology': 'โหราศาสตร์',
    'uranian-astrology': 'โหราศาสตร์',
    'indian-astrology': 'โหราศาสตร์',
    'burmese-astrology': 'โหราศาสตร์',
    // Cards
    'tarot': 'ไพ่ยิปซี',
    'oracle': 'ไพ่ยิปซี',
    'lenormand': 'ไพ่ยิปซี',
    'gypsy-cards': 'ไพ่ยิปซี',
    'i-ching': 'ไพ่ยิปซี',
    'runes': 'ไพ่ยิปซี',
    'promyan-cards': 'ไพ่ยิปซี',
    'thai-cards': 'ไพ่ยิปซี',
    'pok-cards': 'ไพ่ยิปซี',
    // Face & Palm
    'face-reading': 'ดูลายมือ',
    'palm-reading': 'ดูลายมือ',
    // Numerology
    'name-analysis': 'เลขศาสตร์',
    'personal-naming': 'เลขศาสตร์',
    'business-naming': 'เลขศาสตร์',
    'phone-number': 'เลขศาสตร์',
    'license-plate': 'เลขศาสตร์',
    'house-number': 'เลขศาสตร์',
    // Feng Shui
    'home-feng-shui': 'ฮวงจุ้ย',
    'business-feng-shui': 'ฮวงจุ้ย',
    'land-feng-shui': 'ฮวงจุ้ย',
    // Love
    'clairvoyance': 'ดูดวงความรัก',
    'spirit-communication': 'ดูดวงความรัก',
    'wedding-date': 'ดูดวงความรัก',
    'housewarming-date': 'ดูดวงความรัก',
    'car-date': 'ดูดวงความรัก',
    'business-opening-date': 'ดูดวงความรัก',
    'remedy': 'ดูดวงความรัก',
    'fortune-enhancement': 'ดูดวงความรัก',
    'vow-fulfillment': 'ดูดวงความรัก'
};

const mapSpecialties = (specialtyIds) => {
    const mapped = new Set();
    specialtyIds.forEach(id => {
        const enumValue = specialtyMapping[id];
        if (enumValue) {
            mapped.add(enumValue);
        }
    });
    return Array.from(mapped);
};

// @desc    Create advisor (register)
// @route   POST /api/advisors
// @access  Public
router.post('/', uploadMultiple([
    { name: 'profileImage', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 },
    { name: 'idCard', maxCount: 1 },
    { name: 'selfieWithIdCard', maxCount: 1 },
    { name: 'certificate', maxCount: 1 }
]), async (req, res) => {
    try {
        const {
            fullName,
            displayName,
            email,
            phone,
            password,
            specialties,
            description,
            experience,
            pricePerSession,
            quickQuestion,
            quickQuestionPrice,
            enableTrial,
            trialPrice,
            enableOtherService,
            otherServicePrice,
            otherServicePrices,
            videoPrice,
            phonePrice,
            sessionDuration,
            fortuneTellingRules,
            availability,
            contactMethods,
            lineId
        } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'อีเมลนี้ถูกใช้งานแล้ว'
            });
        }

        // Check if user already has advisor profile
        if (existingUser) {
            const existingAdvisor = await Advisor.findOne({ user: existingUser._id });
            if (existingAdvisor) {
                return res.status(400).json({
                    success: false,
                    message: 'คุณมีบัญชีหมอดูอยู่แล้ว'
                });
            }
        }

        // Create user first
        const user = await User.create({
            name: fullName,
            email,
            phone,
            password,
            role: 'advisor'
        });

        // Upload images to Cloudinary
        let profileImageUrl = null;
        if (req.files?.profileImage?.[0]) {
            try {
                const profileResult = await uploadFileToCloudinary(
                    req.files.profileImage[0].buffer,
                    req.files.profileImage[0].mimetype,
                    'dudung/advisors/profiles'
                );
                profileImageUrl = profileResult.url;
                user.avatar = profileImageUrl;
                await user.save();
            } catch (error) {
                console.error('Error uploading profile image:', error);
            }
        }

        // Upload cover image
        let coverImageUrl = null;
        if (req.files?.coverImage?.[0]) {
            try {
                const coverResult = await uploadFileToCloudinary(
                    req.files.coverImage[0].buffer,
                    req.files.coverImage[0].mimetype,
                    'dudung/advisors/covers'
                );
                coverImageUrl = coverResult.url;
            } catch (error) {
                console.error('Error uploading cover image:', error);
            }
        }

        // Upload ID card
        let idCardUrl = null;
        if (req.files?.idCard?.[0]) {
            try {
                const idCardResult = await uploadFileToCloudinary(
                    req.files.idCard[0].buffer,
                    req.files.idCard[0].mimetype,
                    'dudung/advisors/id-cards'
                );
                idCardUrl = idCardResult.url;
            } catch (error) {
                console.error('Error uploading ID card:', error);
            }
        }

        // Upload selfie with ID card (optional)
        let selfieWithIdCardUrl = null;
        if (req.files?.selfieWithIdCard?.[0]) {
            try {
                const selfieResult = await uploadFileToCloudinary(
                    req.files.selfieWithIdCard[0].buffer,
                    req.files.selfieWithIdCard[0].mimetype,
                    'dudung/advisors/selfies'
                );
                selfieWithIdCardUrl = selfieResult.url;
            } catch (error) {
                console.error('Error uploading selfie with ID card:', error);
            }
        }

        // Upload certificate (optional)
        let certificateUrl = null;
        if (req.files?.certificate?.[0]) {
            try {
                const certificateResult = await uploadFileToCloudinary(
                    req.files.certificate[0].buffer,
                    req.files.certificate[0].mimetype,
                    'dudung/advisors/certificates'
                );
                certificateUrl = certificateResult.url;
            } catch (error) {
                console.error('Error uploading certificate:', error);
            }
        }

        // Parse and map specialties
        let specialtiesArray = [];
        if (typeof specialties === 'string') {
            try {
                const parsed = JSON.parse(specialties);
                specialtiesArray = mapSpecialties(Array.isArray(parsed) ? parsed : [parsed]);
            } catch {
                const ids = specialties.split(',').map(s => s.trim());
                specialtiesArray = mapSpecialties(ids);
            }
        } else if (Array.isArray(specialties)) {
            specialtiesArray = mapSpecialties(specialties);
        }

        // Ensure at least one specialty
        if (specialtiesArray.length === 0) {
            specialtiesArray = ['โหราศาสตร์']; // Default
        }

        // Parse availability
        let availabilityArray = [];
        if (typeof availability === 'string') {
            try {
                const availObj = JSON.parse(availability);
                availabilityArray = Object.keys(availObj)
                    .filter(day => availObj[day])
                    .map(day => ({
                        day,
                        slots: []
                    }));
            } catch {
                // If parse fails, use empty array
            }
        } else if (typeof availability === 'object') {
            availabilityArray = Object.keys(availability)
                .filter(day => availability[day])
                .map(day => ({
                    day,
                    slots: []
                }));
        }

        // Parse contact methods
        let contactMethodsObj = {
            chat: true,
            phone: false,
            video: false
        };
        if (contactMethods) {
            if (typeof contactMethods === 'string') {
                try {
                    contactMethodsObj = JSON.parse(contactMethods);
                } catch { }
            } else if (typeof contactMethods === 'object') {
                contactMethodsObj = { ...contactMethodsObj, ...contactMethods };
            }
        }

        // Parse otherServicePrices if it's a string
        let otherServicePricesArray = [];
        if (typeof otherServicePrices === 'string') {
            try {
                otherServicePricesArray = JSON.parse(otherServicePrices);
            } catch (e) {
                console.error('Error parsing otherServicePrices:', e);
            }
        } else if (Array.isArray(otherServicePrices)) {
            otherServicePricesArray = otherServicePrices;
        }

        // Create advisor
        // isVerified will be false by default
        // If idCardUrl exists, status is "pending verification"
        // If idCardUrl is null, status is "unverified"
        const advisor = await Advisor.create({
            user: user._id,
            displayName: displayName || fullName,
            specialties: specialtiesArray,
            description: description || '',
            experience: parseInt(experience) || 0,
            pricePerSession: parseInt(pricePerSession) || 0,
            videoPrice: parseFloat(videoPrice) || 0,
            phonePrice: parseFloat(phonePrice) || 0,
            sessionDuration: parseInt(sessionDuration) || 30,
            enableTrial: enableTrial === 'true' || enableTrial === true,
            trialPrice: parseFloat(trialPrice) || 0,
            enableOtherService: enableOtherService === 'true' || enableOtherService === true,
            otherServicePrice: parseFloat(otherServicePrice) || 0,
            otherServicePrices: otherServicePricesArray,
            quickQuestionPrice: parseFloat(quickQuestionPrice) || 0,
            fortuneTellingRules: fortuneTellingRules || '',
            availability: availabilityArray,
            contactMethods: contactMethodsObj,
            lineId: lineId || '',
            coverImageUrl: coverImageUrl,
            idCardUrl: idCardUrl,
            selfieWithIdCardUrl: selfieWithIdCardUrl,
            certificateUrl: certificateUrl,
            isVerified: false
        });

        const populatedAdvisor = await Advisor.findById(advisor._id).populate('user', 'name email avatar phone');

        // Send confirmation emails
        try {
            // 1. Send to User
            await sendAdvisorRegistrationEmail(email, fullName);

            // 2. Send to Admin
            await sendNewAdvisorNotificationEmail({
                displayName: displayName || fullName,
                fullName,
                email,
                phone,
                specialties: specialtiesArray
            });

            // 3. Notify Admins (In-App)
            await notifyAdmins({
                type: 'request', // or 'advisor'
                title: 'มีหมอดูสมัครใหม่',
                message: `คุณ ${displayName || fullName} ได้สมัครเป็นหมอดูรอการอนุมัติ`,
                link: `/admin/advisors`,
                relatedId: advisor._id
            });

            console.log(`📧 Registration emails sent for ${email}`);
        } catch (emailError) {
            console.error('❌ Failed to send registration emails:', emailError);
            // Don't fail the registration if email fails
        }

        const message = idCardUrl
            ? 'สมัครเป็นหมอดูสำเร็จ รอการอนุมัติจากผู้ดูแลระบบ'
            : 'สมัครเป็นหมอดูสำเร็จ (สถานะ: ไม่ได้ยืนยันตัวตน - กรุณาอัปโหลดบัตรประชาชนเพื่อยืนยันตัวตน)';

        res.status(201).json({
            success: true,
            message: message,
            data: populatedAdvisor
        });
    } catch (error) {
        console.error('Error creating advisor:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการสมัครเป็นหมอดู'
        });
    }
});

// @desc    Get advisor stats
const uploadCover = uploadSingle('coverImage');

// @route   GET /api/advisors/me
// @desc    Get current advisor profile
// @access  Private (Advisor)
router.get('/me', protect, async (req, res) => {
    try {
        const advisor = await Advisor.findOne({ user: req.user._id });
        if (!advisor) {
            return res.status(404).json({ success: false, message: 'Advisor not found' });
        }

        // Always recalculate revenueShare from current DB rank settings
        try {
            const AdvisorRank = (await import('../models/AdvisorRank.model.js')).default;
            const Booking = (await import('../models/Booking.model.js')).default;
            const dbRanks = await AdvisorRank.find().sort({ level: 1 });
            if (dbRanks.length > 0) {
                const totalSessions = await Booking.countDocuments({ advisor: advisor._id, status: 'completed' });
                let matchedRank = dbRanks[0];
                for (let i = dbRanks.length - 1; i >= 0; i--) {
                    if (totalSessions >= (dbRanks[i].requiredSessions || 0)) {
                        matchedRank = dbRanks[i];
                        break;
                    }
                }
                if (advisor.revenueShare !== matchedRank.revenueShare || advisor.rank !== matchedRank.name) {
                    advisor.revenueShare = matchedRank.revenueShare;
                    advisor.rank = matchedRank.name;
                    await advisor.save();
                }
            }
        } catch (syncErr) {
            console.error('Error syncing rank:', syncErr);
        }

        res.json({ success: true, data: advisor });
    } catch (error) {
        console.error('Error fetching advisor profile:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/advisors/stats
// @access  Private (Advisor)
router.get('/stats', protect, async (req, res) => {
    try {
        const advisor = await Advisor.findOne({ user: req.user._id });

        if (!advisor) {
            return res.json({
                success: true,
                data: {
                    totalEarnings: 0,
                    completedSessions: 0,
                    averageRating: 0,
                    totalReviews: 0,
                    thisMonthEarnings: 0
                }
            });
        }

        // Calculate Period Stats (Day, Month, Year)
        const now = new Date();
        const startOfDay = new Date(now.setHours(0, 0, 0, 0));
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);

        const getPeriodStats = async (startDate) => {
            const result = await Booking.aggregate([
                {
                    $match: {
                        advisor: advisor._id,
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
            return result[0] || { revenue: 0, count: 0 };
        };

        const dayStats = await getPeriodStats(startOfDay);
        const monthStats = await getPeriodStats(startOfMonth);
        const yearStats = await getPeriodStats(startOfYear);

        res.json({
            success: true,
            data: {
                totalEarnings: advisor.earnings || 0,
                completedSessions: advisor.totalSessions || 0,
                averageRating: advisor.rating || 0,
                totalReviews: advisor.totalReviews || 0,
                views: advisor.views || 0,
                dayStats,
                monthStats,
                yearStats
            }
        });
    } catch (error) {
        console.error('Error getting stats:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลสถิติ'
        });
    }
});

// @desc    Get advisor's withdrawal history
// @route   GET /api/advisors/withdrawals
// @access  Private (Advisor only)
router.get('/withdrawals', protect, async (req, res) => {
    try {
        // Get advisor from user
        const advisor = await Advisor.findOne({ user: req.user._id });

        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลหมอดู'
            });
        }

        // Get all withdrawal requests for this advisor
        const withdrawals = await WithdrawalRequest.find({ advisor: advisor._id })
            .sort({ createdAt: -1 }) // Latest first
            .lean();

        // Transform data to match frontend expectations
        const transformedWithdrawals = withdrawals.map(w => ({
            ...w,
            credits: w.amount, // Original amount in credits
            amount: w.netAmount || Math.floor(w.amount * (w.revenueShare / 100)), // THB amount
            bankAccount: w.bankDetails // Rename for consistency
        }));

        res.json({
            success: true,
            data: transformedWithdrawals
        });
    } catch (error) {
        console.error('Error getting withdrawal history:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลประวัติการถอนเงิน'
        });
    }
});

// @desc    Get all advisors
// @route   GET /api/advisors
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { verified, status } = req.query;
        const query = {};
        if (verified !== undefined) {
            query.isVerified = verified === 'true';
        }
        if (status && status !== 'all') {
            query.status = status;
        }

        const advisors = await Advisor.find(query).populate('user', 'name email avatar credits phone').sort({ createdAt: -1 });
        res.json({
            success: true,
            count: advisors.length,
            data: advisors
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @desc    Get single advisor
// @route   GET /api/advisors/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Validate ObjectId format to prevent casting errors
        if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid advisor ID format'
            });
        }

        let advisor = await Advisor.findById(id).populate('user', 'name email avatar phone');

        if (!advisor) {
            // Try to find by user ID if not found by advisor ID
            advisor = await Advisor.findOne({ user: id }).populate('user', 'name email avatar phone');
        }

        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบหมอดู'
            });
        }

        // Increment views
        advisor.views = (advisor.views || 0) + 1;
        await advisor.save();

        res.json({
            success: true,
            data: advisor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @desc    Approve advisor
// @route   PUT /api/advisors/:id/approve
// @access  Private/Admin
router.put('/:id/approve', protect, authorize('admin'), async (req, res) => {
    try {
        const advisor = await Advisor.findById(req.params.id);

        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบหมอดู'
            });
        }

        advisor.isVerified = true;
        await advisor.save();

        const populatedAdvisor = await Advisor.findById(req.params.id).populate('user', 'name email avatar');

        // Send approval email
        try {
            if (populatedAdvisor.user && populatedAdvisor.user.email) {
                await sendAdvisorApprovedEmail(populatedAdvisor.user.email, populatedAdvisor.user.name);
                console.log(`📧 Approval email sent to ${populatedAdvisor.user.email}`);
            }
        } catch (emailError) {
            console.error('❌ Failed to send approval email:', emailError);
        }

        res.json({
            success: true,
            message: 'อนุมัติหมอดูสำเร็จ',
            data: populatedAdvisor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @desc    Reject advisor
// @route   PUT /api/advisors/:id/reject
// @access  Private/Admin
router.put('/:id/reject', protect, authorize('admin'), async (req, res) => {
    try {
        const advisor = await Advisor.findById(req.params.id);

        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบหมอดู'
            });
        }

        advisor.isVerified = false;
        await advisor.save();

        const populatedAdvisor = await Advisor.findById(req.params.id).populate('user', 'name email avatar');

        res.json({
            success: true,
            message: 'ปฏิเสธหมอดูสำเร็จ',
            data: populatedAdvisor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @desc    Update advisor
// @route   PUT /api/advisors/:id
// @access  Private (Admin or Advisor owner)
router.put('/:id', protect, async (req, res) => {
    try {
        const {
            displayName,
            description,
            pricePerSession,
            videoPrice,
            phonePrice,
            sessionDuration,
            enableTrial,
            trialPrice,
            enableOtherService,
            otherServicePrice,
            otherServicePrices,
            experience,
            specialties,
            contactMethods,
            quickQuestionPrice,
            trialSession,
            trialSessionPrice,
            fortuneTellingRules,
            lineId
        } = req.body;
        const advisorId = req.params.id;

        const advisor = await Advisor.findById(advisorId);

        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบหมอดู'
            });
        }

        // Check if user is admin or the advisor owner
        if (req.user.role !== 'admin' && advisor.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่มีสิทธิ์แก้ไขข้อมูลนี้'
            });
        }

        if (displayName) advisor.displayName = displayName;
        if (description !== undefined) advisor.description = description;
        if (pricePerSession !== undefined) advisor.pricePerSession = parseInt(pricePerSession);

        // New Fields
        if (videoPrice !== undefined) advisor.videoPrice = parseFloat(videoPrice) || 0;
        if (phonePrice !== undefined) advisor.phonePrice = parseFloat(phonePrice) || 0;
        if (sessionDuration !== undefined) advisor.sessionDuration = parseInt(sessionDuration) || 30;
        if (enableTrial !== undefined) advisor.enableTrial = (enableTrial === true || enableTrial === 'true');
        if (trialPrice !== undefined) advisor.trialPrice = parseFloat(trialPrice) || 0;
        if (enableOtherService !== undefined) advisor.enableOtherService = (enableOtherService === true || enableOtherService === 'true');
        if (otherServicePrice !== undefined) advisor.otherServicePrice = parseFloat(otherServicePrice) || 0;
        if (otherServicePrices !== undefined && Array.isArray(otherServicePrices)) {
            advisor.otherServicePrices = otherServicePrices;
        }

        if (experience !== undefined) advisor.experience = parseInt(experience);
        if (specialties && Array.isArray(specialties)) {
            advisor.specialties = specialties;
        }
        if (contactMethods) {
            advisor.contactMethods = {
                chat: contactMethods.chat !== undefined ? contactMethods.chat : advisor.contactMethods.chat,
                phone: contactMethods.phone !== undefined ? contactMethods.phone : advisor.contactMethods.phone,
                video: contactMethods.video !== undefined ? contactMethods.video : advisor.contactMethods.video
            };
        }
        if (quickQuestionPrice !== undefined) advisor.quickQuestionPrice = parseFloat(quickQuestionPrice) || 0;

        // Backward compatibility
        if (trialSession !== undefined) advisor.trialSession = trialSession === true || trialSession === 'true';
        if (trialSessionPrice !== undefined) advisor.trialSessionPrice = parseFloat(trialSessionPrice) || 0;

        if (fortuneTellingRules !== undefined) advisor.fortuneTellingRules = fortuneTellingRules || '';
        if (lineId !== undefined) advisor.lineId = lineId;

        await advisor.save();

        const populatedAdvisor = await Advisor.findById(advisorId).populate('user', 'name email avatar phone');

        res.json({
            success: true,
            message: 'อัปเดตข้อมูลหมอดูสำเร็จ',
            data: populatedAdvisor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @desc    Update advisor cover image
// @route   PUT /api/advisors/:id/cover-image
// @access  Private (Admin or Advisor owner)
router.put('/:id/cover-image', protect, uploadSingle('coverImage'), async (req, res) => {
    try {
        const advisorId = req.params.id;
        const advisor = await Advisor.findById(advisorId);

        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบหมอดู'
            });
        }

        // Check if user is admin or the advisor owner
        if (req.user.role !== 'admin' && advisor.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่มีสิทธิ์แก้ไขข้อมูลนี้'
            });
        }

        // Upload cover image to Cloudinary
        if (req.file) {
            try {
                const coverResult = await uploadFileToCloudinary(
                    req.file.buffer,
                    req.file.mimetype,
                    'dudung/advisors/covers'
                );
                advisor.coverImageUrl = coverResult.url;
                await advisor.save();
            } catch (error) {
                console.error('Error uploading cover image:', error);
                return res.status(500).json({
                    success: false,
                    message: 'ไม่สามารถอัปโหลดรูปปกได้'
                });
            }
        } else {
            return res.status(400).json({
                success: false,
                message: 'กรุณาเลือกรูปภาพ'
            });
        }

        const populatedAdvisor = await Advisor.findById(advisorId).populate('user', 'name email avatar phone');

        res.json({
            success: true,
            message: 'อัปเดตรูปปกสำเร็จ',
            data: populatedAdvisor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// @desc    Update advisor online status
// @route   PUT /api/advisors/:id/online-status
// @access  Private (Advisor only)
router.put('/:id/online-status', protect, async (req, res) => {
    try {
        const { isOnline } = req.body;
        const advisorId = req.params.id;

        // Check if user is the advisor owner
        const advisor = await Advisor.findById(advisorId);
        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบหมอดู'
            });
        }

        // Check if user owns this advisor profile
        if (req.user.role !== 'admin' && advisor.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่มีสิทธิ์แก้ไขสถานะนี้'
            });
        }

        advisor.isOnline = isOnline === true || isOnline === 'true';
        await advisor.save();

        const populatedAdvisor = await Advisor.findById(advisorId).populate('user', 'name email avatar');

        res.json({
            success: true,
            message: advisor.isOnline ? 'อัปเดตสถานะออนไลน์สำเร็จ' : 'อัปเดตสถานะออฟไลน์สำเร็จ',
            data: populatedAdvisor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการอัปเดตสถานะ'
        });
    }
});

// @desc    Delete advisor
// @route   DELETE /api/advisors/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const advisor = await Advisor.findById(req.params.id);

        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบหมอดู'
            });
        }

        await Advisor.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'ลบหมอดูสำเร็จ'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
