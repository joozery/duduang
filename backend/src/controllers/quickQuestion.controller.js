import QuickQuestion from '../models/QuickQuestion.model.js';
import Booking from '../models/Booking.model.js';
import User from '../models/User.model.js';
import Advisor from '../models/Advisor.model.js';
import ChatMessage from '../models/ChatMessage.model.js';
import { sendQuickQuestionNotification, sendQuickQuestionAnswerNotification } from '../services/email.service.js';

// @desc    Create quick questions
// @route   POST /api/quick-questions
// @access  Private
export const createQuickQuestions = async (req, res) => {
    try {
        const { bookingId, questions, questionCount } = req.body;
        const userId = req.user._id;

        // Debug logging
        console.log('🔍 [Quick Question] Request received:', {
            bookingId,
            questionsCount: questions?.length,
            questionCount,
            questions: questions,
            userId: userId?.toString()
        });

        // Validate input
        if (!bookingId) {
            console.log('❌ [Quick Question] Missing bookingId');
            return res.status(400).json({
                success: false,
                message: 'กรุณาระบุการจอง'
            });
        }

        if (!questions || !Array.isArray(questions) || questions.length === 0) {
            console.log('❌ [Quick Question] Invalid questions:', { questions, isArray: Array.isArray(questions), length: questions?.length });
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอกคำถาม'
            });
        }

        if (questions.length !== questionCount) {
            console.log('❌ [Quick Question] Question count mismatch:', { questionsLength: questions.length, questionCount });
            return res.status(400).json({
                success: false,
                message: 'จำนวนคำถามไม่ตรงกัน'
            });
        }

        // Get booking
        const booking = await Booking.findById(bookingId)
            .populate('advisor')
            .populate('user');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลการจอง'
            });
        }

        // Check if user owns this booking
        if (booking.user._id.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่มีสิทธิ์เข้าถึงการจองนี้'
            });
        }

        // Check if booking is in progress
        if (booking.status !== 'in-progress') {
            console.log('❌ [Quick Question] Booking status is not in-progress:', { bookingId, status: booking.status });
            return res.status(400).json({
                success: false,
                message: 'การจองนี้ไม่สามารถตั้งคำถามได้'
            });
        }

        // Check if quick questions already exist for this booking
        const existingQuestions = await QuickQuestion.findOne({ booking: bookingId });
        if (existingQuestions) {
            // Allow creating new questions if the existing one is closed
            if (existingQuestions.status === 'closed' || existingQuestions.status === 'cancelled') {
                console.log('ℹ️ [Quick Question] Existing question is closed, allowing new question');
                // Continue to create new question
            } else if (existingQuestions.status === 'pending_closure') {
                // Check if pending_closure has expired (24 hours)
                const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
                if (existingQuestions.closureRequestedAt && existingQuestions.closureRequestedAt < twentyFourHoursAgo) {
                    console.log('ℹ️ [Quick Question] Pending closure expired, auto-closing and allowing new question');
                    // Auto-close the expired pending_closure
                    existingQuestions.status = 'closed';
                    existingQuestions.closedAt = new Date();
                    existingQuestions.closedBy = 'system';
                    await existingQuestions.save();
                    // Continue to create new question
                } else {
                    console.log('❌ [Quick Question] Questions pending closure, cannot create new yet');
                    return res.status(400).json({
                        success: false,
                        message: 'มีคำถามที่รอการปิดเคสอยู่ กรุณารอการยืนยันหรือรอให้ครบ 24 ชั่วโมง'
                    });
                }
            } else {
                // Status is 'pending' or 'answered' - cannot create new
                console.log('❌ [Quick Question] Questions already exist for booking:', bookingId, 'Status:', existingQuestions.status);
                return res.status(400).json({
                    success: false,
                    message: 'มีการตั้งคำถามสำหรับการจองนี้แล้ว'
                });
            }
        }

        // Get advisor
        const advisor = await Advisor.findById(booking.advisor._id);
        if (!advisor) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลหมอดู'
            });
        }

        // Get price per question
        const pricePerQuestion = advisor.quickQuestionPrice || 50; // Default 50 credits per question
        const totalPrice = pricePerQuestion * questions.length;

        // Get user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลผู้ใช้'
            });
        }

        // Check user credits
        if (user.credits < totalPrice) {
            console.log('❌ [Quick Question] Insufficient credits:', {
                userId: user._id,
                currentCredits: user.credits,
                requiredCredits: totalPrice
            });
            return res.status(400).json({
                success: false,
                message: 'เครดิตไม่เพียงพอ กรุณาเติมเครดิต',
                requiredCredits: totalPrice,
                currentCredits: user.credits
            });
        }

        // Create questions array with order
        const questionsArray = questions.map((q, index) => ({
            question: q,
            order: index + 1
        }));

        // Create quick question document
        const quickQuestion = await QuickQuestion.create({
            booking: bookingId,
            user: userId,
            advisor: booking.advisor._id,
            questions: questionsArray,
            totalQuestions: questions.length,
            pricePerQuestion,
            totalPrice,
            creditsDeducted: totalPrice,
            status: 'pending'
        });

        // Deduct credits
        user.credits -= totalPrice;
        await user.save();

        // Update booking price for stats consistency
        await Booking.findByIdAndUpdate(bookingId, { price: totalPrice });

        // Create chat messages for each question
        try {
            const { getIO } = await import('../socket.js');
            const io = getIO();

            for (let i = 0; i < questions.length; i++) {
                const questionText = questions[i];
                const chatMessage = await ChatMessage.create({
                    booking: bookingId,
                    sender: userId,
                    message: `คำถามที่ ${i + 1}: ${questionText}`
                });

                // Populate sender for socket emission
                const populatedMessage = await ChatMessage.findById(chatMessage._id)
                    .populate('sender', 'name avatar role');

                // Emit socket event for real-time update
                if (io) {
                    io.to(`chat-${bookingId}`).emit('new-message', {
                        message: populatedMessage
                    });
                }
            }
            console.log(`✅ Created ${questions.length} chat messages for quick questions`);
        } catch (chatError) {
            console.error('❌ Error creating chat messages for quick questions:', chatError);
            // Don't fail the request if chat message creation fails
        }

        // Populate and return
        const populated = await QuickQuestion.findById(quickQuestion._id)
            .populate('user', 'name email avatar')
            .populate('advisor', 'displayName')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name email avatar'
                }
            });

        // Send Notification Email
        try {
            const advisorUser = populated.advisor.user;
            if (advisorUser && advisorUser.email) {
                await sendQuickQuestionNotification(
                    advisorUser.email,
                    populated.advisor.displayName,
                    populated.user.name,
                    questions[0],
                    bookingId // Pass bookingId to create direct chat link
                );
                console.log(`📧 Quick Question notification sent to advisor ${advisorUser.email}`);
            }
        } catch (emailErr) {
            console.error('❌ Failed to send quick question notification:', emailErr);
        }

        res.status(201).json({
            success: true,
            message: 'ตั้งคำถามสำเร็จ',
            data: populated
        });
    } catch (error) {
        console.error('❌ [Quick Question] Error creating quick questions:', error);
        console.error('❌ [Quick Question] Error stack:', error.stack);
        console.error('❌ [Quick Question] Request body:', req.body);
        console.error('❌ [Quick Question] User:', req.user?._id);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการตั้งคำถาม'
        });
    }
};

// @desc    Get quick questions by booking
// @route   GET /api/quick-questions/booking/:bookingId
// @access  Private
export const getQuickQuestionsByBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const userId = req.user._id;

        // Validate ObjectId format
        if (!bookingId || !bookingId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'รูปแบบ ID การจองไม่ถูกต้อง'
            });
        }

        // Get booking
        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลการจอง'
            });
        }

        // Check access
        if (req.user.role !== 'admin') {
            if (booking.user.toString() !== userId.toString()) {
                const advisor = await Advisor.findOne({ user: userId });
                if (!advisor || booking.advisor.toString() !== advisor._id.toString()) {
                    return res.status(403).json({
                        success: false,
                        message: 'คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้'
                    });
                }
            }
        }

        // Get quick questions
        const quickQuestion = await QuickQuestion.findOne({ booking: bookingId }).sort({ createdAt: -1 })
            .populate('user', 'name email avatar')
            .populate('advisor', 'displayName')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name email avatar'
                }
            });

        if (!quickQuestion) {
            return res.json({
                success: true,
                data: null
            });
        }

        res.json({
            success: true,
            data: quickQuestion
        });
    } catch (error) {
        console.error('Error getting quick questions:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลคำถาม'
        });
    }
};

// @desc    Answer a question
// @route   PUT /api/quick-questions/:id/answer
// @access  Private (Advisor only)
export const answerQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const { questionIndex, answer } = req.body;
        const userId = req.user._id;

        if (questionIndex === undefined || !answer) {
            return res.status(400).json({
                success: false,
                message: 'กรุณาระบุคำถามและคำตอบ'
            });
        }

        // Get quick question
        const quickQuestion = await QuickQuestion.findById(id);
        if (!quickQuestion) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลคำถาม'
            });
        }

        // Check if user is the advisor
        const advisor = await Advisor.findOne({ user: userId });
        if (!advisor || quickQuestion.advisor.toString() !== advisor._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่มีสิทธิ์ตอบคำถามนี้'
            });
        }

        // Check if question exists
        if (questionIndex < 0 || questionIndex >= quickQuestion.questions.length) {
            return res.status(400).json({
                success: false,
                message: 'ไม่พบคำถามที่ระบุ'
            });
        }

        // Update answer
        quickQuestion.questions[questionIndex].answer = answer;
        quickQuestion.questions[questionIndex].answeredAt = new Date();

        // Check if all questions are answered
        const allAnswered = quickQuestion.questions.every(q => q.answer !== null);
        if (allAnswered) {
            quickQuestion.status = 'answered';
        }

        await quickQuestion.save();

        // Create chat message for the answer
        try {
            const question = quickQuestion.questions[questionIndex];
            const chatMessage = await ChatMessage.create({
                booking: quickQuestion.booking,
                sender: userId,
                message: `คำตอบสำหรับคำถามที่ ${questionIndex + 1}: ${answer}`
            });

            // Populate sender for socket emission
            const populatedMessage = await ChatMessage.findById(chatMessage._id)
                .populate('sender', 'name avatar role');

            // Emit socket event for real-time update
            const { getIO } = await import('../socket.js');
            const io = getIO();
            if (io) {
                io.to(`chat-${quickQuestion.booking}`).emit('new-message', {
                    message: populatedMessage
                });
            }

            console.log(`✅ Created chat message for answer to question ${questionIndex + 1}`);
        } catch (chatError) {
            console.error('❌ Error creating chat message for answer:', chatError);
            // Don't fail the request if chat message creation fails
        }

        // Populate and return
        const populated = await QuickQuestion.findById(quickQuestion._id)
            .populate('user', 'name email avatar')
            .populate('booking', '_id')
            .populate('advisor', 'displayName')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name email avatar'
                }
            });

        // Send email notification to user only for the FIRST answer in this booking
        try {
            const userEmail = populated.user?.email;
            const advisorName = populated.advisor?.displayName || 'หมอดู';
            const bookingId = populated.booking?._id || populated.booking;

            if (userEmail && bookingId) {
                // Fetch the actual booking to check isAnswered status
                const booking = await Booking.findById(bookingId);

                if (booking && !booking.isAnswered) {
                    // Mark as answered and send email
                    booking.isAnswered = true;
                    await booking.save();

                    await sendQuickQuestionAnswerNotification(
                        userEmail,
                        populated.user.name,
                        advisorName,
                        populated.questions[questionIndex].question,
                        answer,
                        bookingId.toString()
                    );
                    console.log(`📧 First Answer notification sent to user ${userEmail}`);
                } else {
                    console.log(`ℹ️ Answer notification skipped (not the first reply) for booking ${bookingId}`);
                }
            }
        } catch (emailErr) {
            console.error('❌ Failed to send answer notification:', emailErr);
            // Don't fail the request if email fails
        }

        res.json({
            success: true,
            message: 'ตอบคำถามสำเร็จ',
            data: populated
        });
    } catch (error) {
        console.error('Error answering question:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการตอบคำถาม'
        });
    }
};

// @desc    Get pending quick questions for advisor
// @route   GET /api/quick-questions/pending
// @access  Private (Advisor)
export const getPendingQuickQuestions = async (req, res) => {
    try {
        const userId = req.user._id;

        // Find advisor
        const advisor = await Advisor.findOne({ user: userId });
        if (!advisor) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่ใช่หมอดู'
            });
        }

        // Get pending or answered quick questions
        let quickQuestions = await QuickQuestion.find({
            advisor: advisor._id,
            status: { $in: ['pending', 'answered'] }
        })
            .populate('user', 'name email avatar')
            .populate('booking', 'method price scheduledDate')
            .sort({ createdAt: -1 })
            .lean();

        // Populate unreadCount for each question's booking
        const bookingIds = quickQuestions.map(q => q.booking?._id || q.booking).filter(id => id);

        if (bookingIds.length > 0) {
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

            const unreadMap = unreadStats.reduce((acc, curr) => {
                acc[curr._id.toString()] = curr.count;
                return acc;
            }, {});

            quickQuestions = quickQuestions.map(q => ({
                ...q,
                unreadCount: q.booking ? (unreadMap[q.booking._id?.toString() || q.booking?.toString()] || 0) : 0
            }));
        }

        res.json({
            success: true,
            data: quickQuestions
        });
    } catch (error) {
        console.error('Error getting pending quick questions:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลคำถาม'
        });
    }
};

// @desc    Get quick questions for user
// @route   GET /api/quick-questions/user
// @access  Private (User only)
export const getUserQuickQuestions = async (req, res) => {
    try {
        const userId = req.user._id;
        const isAdvisor = req.user.role === 'advisor';

        let query = { user: userId };
        let populatePath = {
            path: 'advisor',
            populate: {
                path: 'user',
                select: 'name email avatar'
            }
        };

        if (isAdvisor) {
            const advisor = await Advisor.findOne({ user: userId });
            if (advisor) {
                query = { advisor: advisor._id };
                populatePath = {
                    path: 'user',
                    select: 'name email avatar'
                };
            }
        }

        const quickQuestions = await QuickQuestion.find(query)
            .populate(populatePath)
            .populate('booking', '_id status')
            .sort({ createdAt: -1 }); // Newest first

        res.json({
            success: true,
            data: quickQuestions
        });
    } catch (error) {
        console.error('Error getting user quick questions:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลคำถาม'
        });
    }
};

// @desc    Close quick question case
// @route   PUT /api/quick-questions/:id/close
// @access  Private
export const closeQuickQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        // Get quick question
        const quickQuestion = await QuickQuestion.findById(id)
            .populate('booking');

        if (!quickQuestion) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลคำถาม'
            });
        }

        // Check access
        const isUser = quickQuestion.user.toString() === userId.toString();
        const advisor = await Advisor.findOne({ user: userId });
        const isAdvisor = advisor && quickQuestion.advisor.toString() === advisor._id.toString();

        if (req.user.role !== 'admin' && !isUser && !isAdvisor) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่มีสิทธิ์ปิดเคสนี้'
            });
        }

        // Check if already closed
        if (quickQuestion.status === 'closed') {
            return res.status(400).json({
                success: false,
                message: 'เคสนี้ถูกปิดแล้ว'
            });
        }

        // If advisor requests closure, set to pending_closure and wait for user confirmation
        if (isAdvisor && quickQuestion.status !== 'pending_closure') {
            quickQuestion.status = 'pending_closure';
            quickQuestion.closureRequestedAt = new Date();
            quickQuestion.closedBy = null; // Will be set when actually closed
        } else if (isUser) {
            // If user confirms closure, close immediately
            quickQuestion.status = 'closed';
            quickQuestion.closedAt = new Date();
            quickQuestion.closedBy = 'user';
        } else {
            // If user closes directly (not from advisor request), close immediately
            quickQuestion.status = 'closed';
            quickQuestion.closedAt = new Date();
            quickQuestion.closedBy = 'user';
        }

        await quickQuestion.save();

        // Also update the associated booking status
        if (quickQuestion.booking) {
            await Booking.findByIdAndUpdate(quickQuestion.booking._id || quickQuestion.booking, {
                status: quickQuestion.status
            });
            console.log(`📊 Updated booking ${quickQuestion.booking} status to ${quickQuestion.status}`);
        }

        // Populate and return
        const populated = await QuickQuestion.findById(quickQuestion._id)
            .populate('user', 'name email avatar')
            .populate('advisor', 'displayName')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name email avatar'
                }
            });

        const message = quickQuestion.status === 'pending_closure'
            ? 'ส่งคำขอปิดเคสแล้ว รอผู้ใช้ยืนยันภายใน 24 ชั่วโมง'
            : 'ปิดเคสสำเร็จ';

        res.json({
            success: true,
            message: message,
            data: populated
        });
    } catch (error) {
        console.error('Error closing quick question:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการปิดเคส'
        });
    }
};

// @desc    Confirm closure (User confirms advisor's closure request)
// @route   PUT /api/quick-questions/:id/confirm-closure
// @access  Private (User only)
export const confirmClosure = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        // Get quick question
        const quickQuestion = await QuickQuestion.findById(id);

        if (!quickQuestion) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลคำถาม'
            });
        }

        // Check if user owns this quick question
        if (quickQuestion.user.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่มีสิทธิ์ยืนยันการปิดเคสนี้'
            });
        }

        // Check if status is pending_closure
        if (quickQuestion.status !== 'pending_closure') {
            return res.status(400).json({
                success: false,
                message: 'เคสนี้ไม่ได้รอยืนยันการปิด'
            });
        }

        // Close the case
        quickQuestion.status = 'closed';
        quickQuestion.closedAt = new Date();
        quickQuestion.closedBy = 'user';

        await quickQuestion.save();

        // Also update the associated booking status to 'completed' since it's now fully closed
        if (quickQuestion.booking) {
            await Booking.findByIdAndUpdate(quickQuestion.booking, {
                status: 'completed',
                completedAt: new Date()
            });
            console.log(`📊 Updated booking ${quickQuestion.booking} status to completed`);
        }

        // Pay advisor when case is closed
        try {
            const advisor = await Advisor.findById(quickQuestion.advisor).populate('user');
            if (advisor) {
                const creditsToAdd = quickQuestion.creditsDeducted || 0;
                const currentCredits = Number(advisor.credits) || 0;
                const currentEarnings = Number(advisor.earnings) || 0;

                advisor.credits = currentCredits + creditsToAdd;
                advisor.currentBalance = (advisor.currentBalance || 0) + creditsToAdd;
                advisor.earnings = currentEarnings + creditsToAdd;
                await advisor.save();

                // Also update user credits
                const advisorUser = await User.findById(advisor.user._id || advisor.user);
                if (advisorUser) {
                    const userCurrentCredits = Number(advisorUser.credits) || 0;
                    advisorUser.credits = userCurrentCredits + creditsToAdd;
                    await advisorUser.save();
                    console.log(`💰 Advisor ${advisor._id} received ${creditsToAdd} credits from quick question closure, advisor credits: ${advisor.credits}, user credits: ${advisorUser.credits}`);
                }
            }
        } catch (error) {
            console.error('Error paying advisor:', error);
            // Don't fail the closure if payment fails, just log it
        }

        // Populate and return
        const populated = await QuickQuestion.findById(quickQuestion._id)
            .populate('user', 'name email avatar')
            .populate('advisor', 'displayName')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name email avatar'
                }
            });

        res.json({
            success: true,
            message: 'ยืนยันการปิดเคสสำเร็จ',
            data: populated
        });
    } catch (error) {
        console.error('Error confirming closure:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการยืนยันการปิดเคส'
        });
    }
};

// @desc    Cancel quick question due to timeout
// @route   PUT /api/quick-questions/:id/cancel
// @access  Private (User only)
export const cancelQuickQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        // Get quick question
        const quickQuestion = await QuickQuestion.findById(id).populate('user');

        if (!quickQuestion) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลคำถาม'
            });
        }

        // Check ownership
        if (quickQuestion.user._id.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่มีสิทธิ์ยกเลิกคำถามนี้'
            });
        }

        // Check status - must be pending
        if (quickQuestion.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'ไม่สามารถยกเลิกคำถามนี้ได้ เนื่องจากสถานะไม่ใช่รอตอบ'
            });
        }

        // Check time condition (2 minutes)
        // Adjust logic to allow cancellation after 2 minutes of creation
        const timeoutThreshold = new Date(quickQuestion.createdAt.getTime() + 2 * 60 * 1000); // 2 Minutes
        const now = new Date();

        if (now < timeoutThreshold) {
            const secondsLeft = Math.ceil((timeoutThreshold - now) / 1000);
            return res.status(400).json({
                success: false,
                message: `ยังไม่ครบกำหนดเวลา 2 นาที (เหลืออีก ${secondsLeft} วินาที)`
            });
        }

        // Process cancellation
        quickQuestion.status = 'cancelled';
        quickQuestion.closedAt = new Date();
        quickQuestion.closedBy = 'user_timeout';

        // Refund credits
        if (quickQuestion.creditsDeducted > 0) {
            const user = await User.findById(userId);
            if (user) {
                console.log(`💎 [cancelQuickQuestion] Prior credits for ${user.email}: ${user.credits}`);
                user.credits += quickQuestion.creditsDeducted;
                await user.save();
                console.log(`💰 Refunded ${quickQuestion.creditsDeducted} credits to user ${user.email}. New Balance: ${user.credits}`);
            }
        }

        await quickQuestion.save();

        // Also update the associated booking status to 'cancelled'
        if (quickQuestion.booking) {
            await Booking.findByIdAndUpdate(quickQuestion.booking, {
                status: 'cancelled'
            });
            console.log(`📊 Updated booking ${quickQuestion.booking} status to cancelled`);
        }

        // Emit socket event
        try {
            const { getIO } = await import('../socket.js');
            const io = getIO();
            if (io) {
                io.emit('quick-question-updated', quickQuestion); // Broadcast update
                // Also notify specific room
                io.to(`chat-${quickQuestion.booking}`).emit('quick-question-cancelled', {
                    message: 'คำถามถูกยกเลิกเนื่องจากหมดเวลา',
                    quickQuestion
                });
            }
        } catch (socketError) {
            console.error('Socket error:', socketError);
        }

        res.json({
            success: true,
            message: 'ยกเลิกคำถามและคืนเครดิตเรียบร้อยแล้ว',
            data: quickQuestion
        });

    } catch (error) {
        console.error('Error canceling quick question:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการยกเลิกคำถาม'
        });
    }
};