import mongoose from 'mongoose';

const quickQuestionSchema = new mongoose.Schema({
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true
    },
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
    questions: [{
        question: {
            type: String,
            required: true,
            trim: true
        },
        answer: {
            type: String,
            default: null
        },
        answeredAt: {
            type: Date,
            default: null
        },
        order: {
            type: Number,
            required: true
        }
    }],
    totalQuestions: {
        type: Number,
        required: true,
        min: 1
    },
    pricePerQuestion: {
        type: Number,
        required: true
    },
    totalPrice: {
        type: Number,
        required: true
    },
    creditsDeducted: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'answered', 'pending_closure', 'closed', 'cancelled'],
        default: 'pending'
    },
    closedAt: {
        type: Date,
        default: null
    },
    closureRequestedAt: {
        type: Date,
        default: null
    },
    closedBy: {
        type: String,
        enum: ['user', 'advisor', 'system', 'user_timeout'],
        default: null
    }
}, {
    timestamps: true
});

// Index for faster queries
quickQuestionSchema.index({ booking: 1 });
quickQuestionSchema.index({ user: 1 });
quickQuestionSchema.index({ advisor: 1 });
quickQuestionSchema.index({ status: 1 });

const QuickQuestion = mongoose.model('QuickQuestion', quickQuestionSchema);

export default QuickQuestion;

