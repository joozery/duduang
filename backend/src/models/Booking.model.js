import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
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
    service: {
        type: String,
        required: true
    },
    method: {
        type: String,
        enum: ['chat', 'phone', 'video'],
        required: true
    },
    scheduledDate: {
        type: Date,
        required: true
    },
    duration: {
        type: Number, // minutes
        default: 30
    },
    price: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'pending_closure'],
        default: 'pending'
    },
    notes: {
        type: String
    },
    cancelReason: {
        type: String
    },
    completedAt: {
        type: Date
    },
    isAnswered: {
        type: Boolean,
        default: false
    },
    closureRequestedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
