import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    advisor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Advisor',
        required: true
    },
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: false // Allow reviews without booking
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    comment: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    }
}, {
    timestamps: true
});

// Index to prevent duplicate reviews for the same booking (sparse allows multiple nulls)
reviewSchema.index({ booking: 1 }, { unique: true, sparse: true });
reviewSchema.index({ advisor: 1, createdAt: -1 });
reviewSchema.index({ user: 1 });

const Review = mongoose.model('Review', reviewSchema);

export default Review;


