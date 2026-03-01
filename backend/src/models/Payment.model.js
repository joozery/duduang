
import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    credits: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'THB'
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'cancelled'],
        default: 'pending'
    },
    provider: {
        type: String,
        default: 'rabbit'
    },
    transactionId: {
        type: String
    },
    orderId: {
        type: String,
        required: true,
        unique: true
    },
    paymentUrl: {
        type: String
    },
    metaData: {
        type: Object
    },
    completedAt: {
        type: Date
    }
}, {
    timestamps: true
});

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
