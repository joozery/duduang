import mongoose from 'mongoose';

const broadcastSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    description: {
        type: String,
        required: true,
        maxlength: 2000
    },
    category: {
        type: String,
        required: true,
        enum: ['tarot', 'astrology', 'numerology', 'palmistry', 'crystalball', 'general']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    expiresAt: {
        type: Date,
        required: true
    },
    responses: [{
        advisor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        message: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }]
}, {
    timestamps: true
});

// Index for efficient queries
broadcastSchema.index({ isActive: 1, expiresAt: 1 });
broadcastSchema.index({ user: 1 });
broadcastSchema.index({ category: 1 });

export default mongoose.model('Broadcast', broadcastSchema);
