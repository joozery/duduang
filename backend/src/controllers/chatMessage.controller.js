import ChatMessage from '../models/ChatMessage.model.js';
import Booking from '../models/Booking.model.js';
import QuickQuestion from '../models/QuickQuestion.model.js';
import User from '../models/User.model.js';
import { sendAdvisorReplyNotification } from '../services/email.service.js';

// @desc    Get chat messages for a booking
// @route   GET /api/chat-messages/booking/:bookingId
// @access  Private
export const getChatMessages = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const userId = req.user._id;

        console.log('🔍 [ChatMessage] Getting messages for booking:', { bookingId, userId: userId?.toString() });

        // Validate ObjectId format
        if (!bookingId || !bookingId.match(/^[0-9a-fA-F]{24}$/)) {
            console.log('❌ [ChatMessage] Invalid booking ID format:', bookingId);
            return res.status(400).json({
                success: false,
                message: 'รูปแบบ ID การจองไม่ถูกต้อง'
            });
        }

        // Get booking
        const booking = await Booking.findById(bookingId)
            .populate('user', 'name')
            .populate('advisor', 'displayName')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name'
                }
            });

        if (!booking) {
            console.log('❌ [ChatMessage] Booking not found:', bookingId);
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลการจอง'
            });
        }

        console.log('✅ [ChatMessage] Booking found:', {
            bookingId,
            bookingUserId: booking.user?._id?.toString(),
            advisorUserId: booking.advisor?.user?._id?.toString(),
            currentUserId: userId?.toString(),
            userRole: req.user.role
        });

        // Check access
        if (req.user.role !== 'admin') {
            const isUser = booking.user._id.toString() === userId.toString();
            const advisor = booking.advisor?.user?._id;
            const isAdvisor = advisor && advisor.toString() === userId.toString();

            console.log('🔐 [ChatMessage] Access check:', { isUser, isAdvisor, userRole: req.user.role });

            if (!isUser && !isAdvisor) {
                console.log('❌ [ChatMessage] Access denied');
                return res.status(403).json({
                    success: false,
                    message: 'คุณไม่มีสิทธิ์เข้าถึงข้อความนี้'
                });
            }
        }

        // Get messages (always return messages, even if case is closed)
        const messages = await ChatMessage.find({ booking: bookingId })
            .populate('sender', 'name avatar role')
            .sort({ createdAt: 1 }); // Oldest first

        // Check if case is closed (but still return messages for viewing)
        const quickQuestion = await QuickQuestion.findOne({ booking: bookingId });
        const isClosed = (quickQuestion && quickQuestion.status === 'closed') ||
            booking.status === 'completed' ||
            booking.status === 'cancelled';

        console.log('✅ [ChatMessage] Messages retrieved:', {
            bookingId,
            messageCount: messages.length,
            isClosed
        });

        res.json({
            success: true,
            data: messages,
            isClosed: isClosed || false,
            message: isClosed ? 'เคสนี้ถูกปิดแล้ว ไม่สามารถแชทได้' : undefined
        });
    } catch (error) {
        console.error('❌ [ChatMessage] Error getting chat messages:', error);
        console.error('❌ [ChatMessage] Error stack:', error.stack);
        console.error('❌ [ChatMessage] Request params:', req.params);
        console.error('❌ [ChatMessage] User:', req.user?._id);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลข้อความ'
        });
    }
};

// @desc    Send a chat message
// @route   POST /api/chat-messages
// @access  Private
export const sendChatMessage = async (req, res) => {
    try {
        const { bookingId, message } = req.body;
        const userId = req.user._id;
        let imageUrl = null;

        // Handle image upload if present
        if (req.file) {
            try {
                const { uploadFileToCloudinary } = await import('../utils/fileUpload.js');
                const uploadResult = await uploadFileToCloudinary(
                    req.file.buffer,
                    req.file.mimetype,
                    'dudung/chat-images'
                );
                imageUrl = uploadResult.url;
            } catch (uploadError) {
                console.error('Error uploading chat image:', uploadError);
                return res.status(500).json({
                    success: false,
                    message: 'เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ'
                });
            }
        }

        // Validate: must have either message or image
        if ((!message || !message.trim()) && !imageUrl) {
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอกข้อความหรืออัปโหลดรูปภาพ'
            });
        }

        // Validate ObjectId format
        if (!bookingId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: 'รูปแบบ ID การจองไม่ถูกต้อง'
            });
        }

        // Get booking
        const booking = await Booking.findById(bookingId)
            .populate('user', 'name email')
            .populate('advisor', 'displayName')
            .populate({
                path: 'advisor',
                populate: {
                    path: 'user',
                    select: 'name'
                }
            });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบข้อมูลการจอง'
            });
        }

        // Check access
        if (req.user.role !== 'admin') {
            const isUser = booking.user._id.toString() === userId.toString();
            const advisor = booking.advisor?.user?._id;
            const isAdvisor = advisor && advisor.toString() === userId.toString();

            if (!isUser && !isAdvisor) {
                return res.status(403).json({
                    success: false,
                    message: 'คุณไม่มีสิทธิ์ส่งข้อความในห้องนี้'
                });
            }
        }

        // Check if case is closed
        const quickQuestion = await QuickQuestion.findOne({ booking: bookingId });
        if ((quickQuestion && quickQuestion.status === 'closed') ||
            booking.status === 'completed' ||
            booking.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'การสนทนานี้จบลงแล้ว ไม่สามารถส่งข้อความได้'
            });
        }

        // Create message
        const chatMessage = await ChatMessage.create({
            booking: bookingId,
            sender: userId,
            message: message ? message.trim() : '',
            imageUrl: imageUrl
        });

        // Mark booking as answered if advisor sends a message
        if (req.user.role === 'advisor' && !booking.isAnswered) {
            await Booking.findByIdAndUpdate(bookingId, { isAnswered: true });
            console.log(`✅ [ChatMessage] Session ${bookingId} marked as answered by advisor message`);

            // Send notification email to user
            try {
                const userEmail = booking.user?.email;
                if (userEmail) {
                    await sendAdvisorReplyNotification(
                        userEmail,
                        booking.user.name,
                        booking.advisor?.displayName || 'อาจารย์',
                        bookingId
                    );
                    console.log(`📧 Advisor reply notification sent to user ${userEmail}`);
                }
            } catch (emailErr) {
                console.error('❌ Failed to send advisor reply notification:', emailErr);
            }
        }

        // Populate sender
        const populatedMessage = await ChatMessage.findById(chatMessage._id)
            .populate('sender', 'name avatar role');

        // Emit socket event for real-time update
        const { getIO } = await import('../socket.js');
        const io = getIO();
        if (io) {
            io.to(`booking-${bookingId}`).emit('new-message', {
                message: populatedMessage
            });
        }

        res.status(201).json({
            success: true,
            message: 'ส่งข้อความสำเร็จ',
            data: populatedMessage
        });
    } catch (error) {
        console.error('Error sending chat message:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการส่งข้อความ'
        });
    }
};

// @desc    Mark messages as read
// @route   PUT /api/chat-messages/booking/:bookingId/read
// @access  Private
export const markMessagesAsRead = async (req, res) => {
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
            const isUser = booking.user.toString() === userId.toString();
            const advisor = await booking.populate('advisor');
            const advisorUser = advisor.advisor?.user;
            const isAdvisor = advisorUser && advisorUser.toString() === userId.toString();

            if (!isUser && !isAdvisor) {
                return res.status(403).json({
                    success: false,
                    message: 'คุณไม่มีสิทธิ์เข้าถึงข้อความนี้'
                });
            }
        }

        // Mark all unread messages as read (except messages sent by current user)
        await ChatMessage.updateMany(
            {
                booking: bookingId,
                sender: { $ne: userId },
                isRead: false
            },
            {
                isRead: true,
                readAt: new Date()
            }
        );

        res.json({
            success: true,
            message: 'ทำเครื่องหมายว่าอ่านแล้ว'
        });
    } catch (error) {
        console.error('Error marking messages as read:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการทำเครื่องหมายว่าอ่านแล้ว'
        });
    }
};

