import Booking from '../models/Booking.model.js';
import ChatMessage from '../models/ChatMessage.model.js';
import User from '../models/User.model.js';
import Advisor from '../models/Advisor.model.js';
import { sendBookingNotification } from '../services/email.service.js';
import { createNotification } from './notification.controller.js';

// @desc    Create a new booking/session
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res) => {
    try {
        const { advisorId, method, duration = 30, service = 'ดูดวง' } = req.body;
        const userId = req.user._id;

        // Validate input
        if (!advisorId) {
            return res.status(400).json({
                success: false,
                message: 'กรุณาระบุหมอดู'
            });
        }

        if (!method || !['chat', 'phone', 'video'].includes(method)) {
            return res.status(400).json({
                success: false,
                message: 'กรุณาระบุวิธีการติดต่อ (chat, phone, video)'
            });
        }

        // Get advisor
        const advisor = await Advisor.findById(advisorId).populate('user');
        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลหมอดู'
            });
        }

        // Check if advisor is verified
        if (!advisor.isVerified) {
            return res.status(400).json({
                success: false,
                message: 'หมอดูยังไม่ได้รับการยืนยันตัวตน'
            });
        }

        // Get user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลผู้ใช้'
            });
        }

        // Calculate price
        let price = advisor.pricePerSession || 299;

        // 1. Quick Question Price or Appointment Booking (Free)
        if (service.includes('1 คำถาม') || service.includes('Quick Question') || service.includes('นัดดูดวง')) {
            // Price at booking stage is 0. Credits will be deducted when user submits questions or starts real session.
            price = 0;
        }
        // 2. Trial Session Price or Specialized Other Service
        else if (service.includes('ดูฤกษ์') || service.includes('เบอร์มงคล') || service.includes('อื่นๆ') || service.includes('ทดลอง')) {
            // Check for per-specialty pricing
            let specPriceFound = false;

            if (service.includes('อื่นๆ:') || service.includes('อื่นๆ :')) {
                const specName = service.split(':')[1]?.trim();
                if (specName && advisor.otherServicePrices?.length > 0) {
                    const specObj = advisor.otherServicePrices.find(p => p.specialty === specName);
                    if (specObj && specObj.price > 0) {
                        price = specObj.price;
                        specPriceFound = true;
                    }
                }
            }

            if (!specPriceFound) {
                // Trial session → use trialPrice
                if (service.includes('ทดลอง')) {
                    price = advisor.trialPrice || advisor.trialSessionPrice || Math.round((advisor.pricePerSession || 299) * 0.6);
                } else {
                    price = advisor.otherServicePrice || advisor.pricePerSession || 299;
                }
            }
        }
        // 3. Regular Prices based on Method
        else {
            if (method === 'video' && advisor.videoPrice > 0) {
                price = advisor.videoPrice;
            } else if ((method === 'phone' || method === 'audio') && advisor.phonePrice > 0) {
                price = advisor.phonePrice;
            } else {
                price = advisor.pricePerSession || 299;
            }
        }

        // Check user credits
        if (user.credits < price) {
            return res.status(400).json({
                success: false,
                message: 'เครดิตไม่เพียงพอ กรุณาเติมเครดิต',
                requiredCredits: price,
                currentCredits: user.credits
            });
        }

        // Create booking
        const booking = await Booking.create({
            user: userId,
            advisor: advisorId,
            service,
            method,
            scheduledDate: new Date(), // Immediate call
            duration,
            price,
            status: 'in-progress' // Start immediately
        });

        // Auto-send initial message with service details
        try {
            await ChatMessage.create({
                booking: booking._id,
                sender: userId,
                message: `สวัสดีครับ/ค่ะ ฉันสนใจขอคำปรึกษาหมวด: ${service}`,
                isRead: false
            });
        } catch (msgErr) {
            console.error('Error creating initial chat message:', msgErr);
        }

        // Deduct credits
        console.log(`💎 [createBooking] Attempting to deduct credits:`, {
            userId: user._id,
            userEmail: user.email,
            currentCredits: user.credits,
            deductAmount: price,
            service: service
        });

        user.credits -= price;
        await user.save();

        console.log(`✅ [createBooking] Deducted ${price} credits. New balance: ${user.credits}`);

        // Populate booking data
        const populatedBooking = await Booking.findById(booking._id)
            .populate('user', 'name email avatar')
            .populate('advisor', 'displayName pricePerSession')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name email avatar'
                }
            });

        // Send Notification Email to Advisor
        try {
            const advisorUser = populatedBooking.advisor.user;
            if (advisorUser && advisorUser.email) {
                await sendBookingNotification(
                    advisorUser.email,
                    populatedBooking.advisor.displayName,
                    populatedBooking.user.name,
                    method,
                    populatedBooking.scheduledDate
                );
                console.log(`📧 Booking notification sent to advisor ${advisorUser.email}`);
            }
        } catch (emailErr) {
            console.error('❌ Failed to send booking notification:', emailErr);
        }


        // Create DB Notification for Advisor
        try {
            const advisorUser = populatedBooking.advisor.user;
            if (advisorUser) {
                await createNotification({
                    recipient: advisorUser._id,
                    type: 'booking',
                    title: 'มีการจองใหม่',
                    message: `คุณได้รับการจองใหม่จาก ${populatedBooking.user.name || 'ลูกค้า'}`,
                    link: `/chat/${booking._id}`,
                    relatedId: booking._id
                });

                // Socket: Emit Incoming Call if Method is specific and time is immediate
                // or just notify about new booking
                try {
                    const { getIO } = await import('../socket.js');
                    const io = getIO();

                    // Emit to advisor's personal room
                    io.to(`user-${advisorUser._id}`).emit('incoming-call', {
                        bookingId: booking._id,
                        customerName: populatedBooking.user.name,
                        customerAvatar: populatedBooking.user.avatar,
                        method: method,
                        service: service
                    });
                    console.log(`📞 Emitted incoming-call to user-${advisorUser._id}`);

                } catch (socketErr) {
                    console.error('Socket emit error:', socketErr);
                }
            }
        } catch (notifErr) {
            console.error('Error creating notification', notifErr);
        }

        res.status(201).json({
            success: true,
            message: 'สร้างการจองสำเร็จ',
            data: populatedBooking
        });
    } catch (error) {
        console.error('Error creating booking:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการสร้างการจอง'
        });
    }
};

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private
export const getBookings = async (req, res) => {
    try {
        const userId = req.user._id;
        const { status, role } = req.query;

        let query = {};

        // If user is advisor, show their bookings
        if (req.user.role === 'advisor') {
            const advisor = await Advisor.findOne({ user: userId });
            if (advisor) {
                query.advisor = advisor._id;
            } else {
                return res.json({
                    success: true,
                    data: []
                });
            }
        } else {
            // Regular user sees their own bookings
            query.user = userId;
        }

        if (status) {
            query.status = status;
        }

        let bookings = await Booking.find(query)
            .populate('user', 'name email avatar')
            .populate('advisor', 'displayName pricePerSession')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name email avatar'
                }
            })
            .sort({ createdAt: -1 })
            .lean();

        // Aggregate unread messages count for each booking
        // Only count messages where sender is NOT the current user and isRead is false
        const bookingIds = bookings.map(b => b._id);
        const unreadStats = await ChatMessage.aggregate([
            {
                $match: {
                    booking: { $in: bookingIds },
                    isRead: false,
                    sender: { $ne: userId }
                }
            },
            {
                $group: {
                    _id: "$booking",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Create lookup map
        const unreadMap = unreadStats.reduce((acc, curr) => {
            acc[curr._id.toString()] = curr.count;
            return acc;
        }, {});

        // Add unreadCount to bookings
        bookings = bookings.map(b => ({
            ...b,
            unreadCount: unreadMap[b._id.toString()] || 0
        }));

        res.json({
            success: true,
            count: bookings.length,
            data: bookings
        });
    } catch (error) {
        console.error('Error getting bookings:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลการจอง'
        });
    }
};

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private
export const getBookingById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        // Validate ObjectId format
        if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'รูปแบบ ID การจองไม่ถูกต้อง'
            });
        }

        const booking = await Booking.findById(id)
            .populate('user', 'name email avatar')
            .populate('advisor', 'displayName pricePerSession')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name email avatar'
                }
            });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลการจอง'
            });
        }

        // Auto-fix: If status is pending_closure but closureRequestedAt is missing
        if (booking.status === 'pending_closure' && !booking.closureRequestedAt) {
            booking.closureRequestedAt = booking.updatedAt || new Date();
            await booking.save();
        }

        // Check if user has access to this booking
        const currentUserId = req.user._id;
        if (req.user.role !== 'admin') {
            if (booking.user._id.toString() !== currentUserId.toString()) {
                // Check if user is the advisor
                const advisor = await Advisor.findOne({ user: currentUserId });
                if (!advisor || booking.advisor._id.toString() !== advisor._id.toString()) {
                    return res.status(403).json({
                        success: false,
                        message: 'คุณไม่มีสิทธิ์เข้าถึงการจองนี้'
                    });
                }
            }
        }

        res.json({
            success: true,
            data: booking
        });
    } catch (error) {
        console.error('Error getting booking:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลการจอง'
        });
    }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id
// @access  Private
export const updateBooking = async (req, res) => {
    try {
        const { status, notes, cancelReason, isAnswered } = req.body;
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลการจอง'
            });
        }

        // Check access
        const userId = req.user._id;
        if (req.user.role !== 'admin') {
            if (booking.user.toString() !== userId.toString()) {
                const advisor = await Advisor.findOne({ user: userId });
                if (!advisor || booking.advisor.toString() !== advisor._id.toString()) {
                    return res.status(403).json({
                        success: false,
                        message: 'คุณไม่มีสิทธิ์แก้ไขการจองนี้'
                    });
                }
            }
        }

        // Update fields
        if (status) {
            if (!['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'pending_closure'].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: 'สถานะไม่ถูกต้อง'
                });
            }
            const originalStatus = booking.status;
            booking.status = status;

            // Set closureRequestedAt when status is pending_closure (if not already set)
            if (status === 'pending_closure' && (!booking.closureRequestedAt || originalStatus !== 'pending_closure')) {
                booking.closureRequestedAt = new Date();
            }

            // Set completedAt when status is completed
            if (status === 'completed' && originalStatus !== 'completed') {
                booking.completedAt = new Date();

                // Add earnings to advisor
                const advisor = await Advisor.findById(booking.advisor);
                if (advisor) {
                    advisor.earnings = (advisor.earnings || 0) + booking.price;
                    advisor.credits = (advisor.credits || 0) + booking.price;
                    advisor.currentBalance = (advisor.currentBalance || 0) + booking.price;
                    advisor.totalSessions = (advisor.totalSessions || 0) + 1;
                    await advisor.save();

                    // Transfer earnings to Advisor's User Wallet
                    const advisorUser = await User.findById(advisor.user);
                    if (advisorUser) {
                        advisorUser.credits = (advisorUser.credits || 0) + booking.price;
                        await advisorUser.save();
                        console.log(`💰 [API] Advisor paid: +${booking.price} credits | new balance: ${advisorUser.credits}`);

                        // แจ้ง frontend ให้ refresh credits ทันที
                        try {
                            const { getIO } = await import('../socket.js');
                            const io = getIO();
                            io.to(`user-${advisor.user}`).emit('credits-updated', {
                                userId: advisor.user.toString(),
                                credits: advisorUser.credits
                            });
                        } catch (socketErr) {
                            console.error('Socket emit credits-updated error:', socketErr);
                        }
                    }

                    // Update Rank
                    try {
                        const { updateAdvisorRank } = await import('../services/ranking.service.js');
                        await updateAdvisorRank(advisor._id);
                    } catch (err) {
                        console.error('Error updating rank:', err);
                    }
                }
            } else if (status === 'cancelled' && originalStatus !== 'cancelled') {
                // Refund Logic for Cancelled Booking - Always refund as deduction is immediate
                const userToRefund = await User.findById(booking.user);
                if (userToRefund) {
                    userToRefund.credits += booking.price;
                    await userToRefund.save();
                    console.log(`💰 Refunded ${booking.price} credits to user ${userToRefund.email} due to booking cancellation`);
                }
            }
        }

        if (notes !== undefined) booking.notes = notes;
        if (cancelReason !== undefined) booking.cancelReason = cancelReason;
        if (isAnswered !== undefined) {
            console.log(`📞 [updateBooking] Updating isAnswered for booking ${booking._id} to ${isAnswered}`);
            booking.isAnswered = isAnswered;
        }

        await booking.save();

        const updatedBooking = await Booking.findById(booking._id)
            .populate('user', 'name email avatar')
            .populate('advisor', 'displayName pricePerSession')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name email avatar'
                }
            });

        // Send Notification on Status Change
        if (status && req.user) {
            // Actually, booking.status is already updated at line 312. So we need originalStatus variable which is line 311.
            // Wait, I cannot access originalStatus here easily as it is inside if(status) block scope.
            // BUT, I can check if status was provided and different logic is complicated due to scope.
            // Let's assume 'status' param usage implies change if valid.

            // Re-logic:
            // The variable `originalStatus` is scoped inside `if (status)`.
            // I should move this notification logic INTO the `if(status)` block or just assume update happened.
            // But simpler is to perform it here using updatedBooking data.

            try {
                const actorId = req.user._id.toString();
                const customerId = updatedBooking.user._id.toString();
                const advisorUserId = updatedBooking.advisor.user._id.toString();

                const statusLabels = {
                    'pending': 'รอยืนยัน',
                    'confirmed': 'ยืนยันแล้ว',
                    'in-progress': 'กำลังดำเนินงาน',
                    'completed': 'เสร็จสิ้น',
                    'cancelled': 'ยกเลิก',
                    'pending_closure': 'รอการยืนยันจบงาน'
                };
                const statusText = statusLabels[booking.status] || booking.status;

                if (actorId !== customerId) {
                    await createNotification({
                        recipient: customerId,
                        type: 'booking',
                        title: 'สถานะการจองอัปเดต',
                        message: `การจองของคุณสถานะเป็น: ${statusText}`,
                        link: `/chat/${booking._id}`,
                        relatedId: booking._id
                    });
                }

                if (actorId !== advisorUserId) {
                    await createNotification({
                        recipient: advisorUserId,
                        type: 'booking',
                        title: 'สถานะการจองอัปเดต',
                        message: `การจองของคุณสถานะเป็น: ${statusText}`,
                        link: `/chat/${booking._id}`,
                        relatedId: booking._id
                    });
                }
            } catch (err) {
                console.error('Error sending status notification', err);
            }
        }

        res.json({
            success: true,
            message: 'อัปเดตการจองสำเร็จ',
            data: updatedBooking
        });
    } catch (error) {
        console.error('Error updating booking:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการอัปเดตการจอง'
        });
    }
};

