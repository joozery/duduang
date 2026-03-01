import Review from '../models/Review.model.js';
import Booking from '../models/Booking.model.js';
import Advisor from '../models/Advisor.model.js';

// @desc    Get reviews for an advisor
// @route   GET /api/reviews?advisorId=xxx
// @access  Public
export const getReviews = async (req, res) => {
    try {
        const { advisorId } = req.query;

        if (!advisorId) {
            return res.status(400).json({
                success: false,
                message: 'กรุณาระบุ advisorId'
            });
        }

        const reviews = await Review.find({ advisor: advisorId })
            .populate('user', 'name avatar')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        console.error('Error getting reviews:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลรีวิว'
        });
    }
};

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private (User only)
export const createReview = async (req, res) => {
    try {
        const { advisorId, bookingId, rating, comment } = req.body;
        const userId = req.user._id;

        console.log('📝 [DEBUG] Create Review Request:', { advisorId, bookingId, rating, comment, userId });

        // Validate required fields
        if (!advisorId || !rating || !comment) {
            console.log('❌ [DEBUG] Review Missing Fields:', { advisorId, rating, comment });
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอกข้อมูลให้ครบถ้วน'
            });
        }

        // Check if user is an advisor
        if (req.user.role === 'advisor') {
            return res.status(403).json({
                success: false,
                message: 'บัญชีหมอดูไม่สามารถระบุรีวิวได้'
            });
        }

        // Validate rating
        if (rating < 1 || rating > 5) {
            console.log('❌ [DEBUG] Invalid Rating:', rating);
            return res.status(400).json({
                success: false,
                message: 'คะแนนต้องอยู่ระหว่าง 1-5'
            });
        }

        // Check if booking exists and belongs to user
        let booking = null;

        if (bookingId && !bookingId.startsWith('temp_booking_')) {
            booking = await Booking.findById(bookingId).populate('advisor');

            if (!booking) {
                console.log('❌ [DEBUG] Booking Not Found:', bookingId);
                return res.status(404).json({
                    success: false,
                    message: 'ไม่พบข้อมูลการจอง'
                });
            }

            // Verify booking belongs to user
            if (booking.user.toString() !== userId.toString()) {
                console.log('❌ [DEBUG] User Mismatch:', { bookingUser: booking.user, requestUser: userId });
                return res.status(403).json({
                    success: false,
                    message: 'คุณไม่มีสิทธิ์รีวิวการจองนี้'
                });
            }

            // Verify advisor matches
            if (booking.advisor) {
                const bookingAdvisorId = booking.advisor._id ? booking.advisor._id.toString() : booking.advisor.toString();
                if (bookingAdvisorId !== advisorId) {
                    console.log('❌ [DEBUG] Advisor Mismatch:', { bookingAdvisorId, advisorId });
                    return res.status(400).json({
                        success: false,
                        message: 'ข้อมูล advisor ไม่ตรงกัน'
                    });
                }
            }
        }

        // Check if booking is completed (only if real booking)
        if (booking && booking.status !== 'completed') {
            console.log('❌ [DEBUG] Booking Not Completed:', booking.status);
            return res.status(400).json({
                success: false,
                message: 'สามารถรีวิวได้เฉพาะการจองที่เสร็จสิ้นแล้วเท่านั้น'
            });
        }

        // Check duplicate review (only for real booking)
        if (booking) {
            const existingReview = await Review.findOne({ booking: booking._id });
            if (existingReview) {
                console.log('❌ [DEBUG] Review Exists for Booking:', booking._id);
                return res.status(400).json({
                    success: false,
                    message: 'คุณได้รีวิวการจองนี้แล้ว'
                });
            }
        }

        // Create review
        // Note: booking can be null here for flexible reviews
        const review = await Review.create({
            user: userId,
            advisor: advisorId,
            booking: booking ? booking._id : undefined,
            rating: parseInt(rating),
            comment: comment.trim()
        });

        // Update advisor rating
        const advisor = await Advisor.findById(advisorId);
        if (advisor) {
            const allReviews = await Review.find({ advisor: advisorId });
            if (allReviews.length > 0) {
                const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
                advisor.rating = totalRating / allReviews.length;
                advisor.totalReviews = allReviews.length;
            } else {
                advisor.rating = 0;
                advisor.totalReviews = 0;
            }
            await advisor.save();
        }

        res.status(201).json({
            success: true,
            data: review
        });
    } catch (error) {
        console.error('Error creating review:', error);

        // Handle duplicate key error (specifically for booking: null if unique index exists)
        if (error.code === 11000 && error.keyPattern?.booking) {
            console.log('❌ [DEBUG] Duplicate Review Error (likely null booking collision)');
            // If collision on null booking, we must allow it.
            // But we cannot bypass DB constraint here.
            // Ideally index should be sparse.
            // As a fallback, notify user "System Error: Duplicate Null Review"
            return res.status(500).json({
                success: false,
                message: 'เกิดข้อผิดพลาดในการบันทึกรีวิว (Database Index Constraint). โปรดแจ้งผู้ดูแลระบบ'
            });
        }

        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการสร้างรีวิว'
        });
    }
};

// @desc    Check if user can review an advisor
// @route   GET /api/reviews/check?advisorId=xxx
// @access  Private (User only)
export const checkCanReview = async (req, res) => {
    try {
        const { advisorId } = req.query;
        const userId = req.user._id;

        if (!advisorId) {
            return res.status(400).json({
                success: false,
                message: 'กรุณาระบุ advisorId'
            });
        }

        // Check if user is an advisor
        if (req.user.role === 'advisor') {
            return res.json({
                success: true,
                canReview: false,
                message: 'บัญชีหมอดูไม่สามารถระบุรีวิวได้'
            });
        }

        // Allow everyone to review
        res.json({
            success: true,
            canReview: true,
            availableBookings: [{
                _id: 'temp_booking_' + Date.now(),
                service: 'รีวิวทั่วไป',
                method: 'chat',
                completedAt: new Date(),
                createdAt: new Date()
            }]
        });
    } catch (error) {
        console.error('Error checking review eligibility:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'เกิดข้อผิดพลาดในการตรวจสอบสิทธิ์รีวิว'
        });
    }
};




// @desc    Get all reviews (Admin only)
// @route   GET /api/reviews/admin/all
// @access  Private (Admin only)
export const getAllReviews = async (req, res) => {
    try {
        const reviews = await Review.find({})
            .populate('user', 'name email avatar')
            .populate('advisor', 'displayName user')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        console.error('Error getting all reviews:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลรีวิวทั้งหมด'
        });
    }
};

// @desc    Delete a review (Admin only)
// @route   DELETE /api/reviews/:id
// @access  Private (Admin only)
export const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบรีวิว'
            });
        }

        const advisorId = review.advisor;

        await review.deleteOne();

        // Update advisor rating
        const advisor = await Advisor.findById(advisorId);
        if (advisor) {
            const allReviews = await Review.find({ advisor: advisorId });
            if (allReviews.length > 0) {
                const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
                advisor.rating = totalRating / allReviews.length;
                advisor.totalReviews = allReviews.length;
            } else {
                advisor.rating = 0;
                advisor.totalReviews = 0;
            }
            await advisor.save();
        }

        res.json({
            success: true,
            message: 'ลบรีวิวสำเร็จ'
        });
    } catch (error) {
        console.error('Error deleting review:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการลบุรีวิว'
        });
    }
};
