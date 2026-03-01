import mongoose from 'mongoose';

const withdrawalRequestSchema = new mongoose.Schema({
    advisor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Advisor',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    netAmount: {
        type: Number
    },
    revenueShare: {
        type: Number,
        default: 60
    },
    exchangeRate: {
        type: Number,
        default: 1
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    bankDetails: {
        bankName: String,
        accountNumber: String,
        accountName: String
    },
    transactionRef: {
        type: String // Optional: manual reference or slip url
    },
    slipUrl: {
        type: String
    },
    adminNote: {
        type: String
    },
    processedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    processedAt: {
        type: Date
    }
}, {
    timestamps: true
});

const WithdrawalRequest = mongoose.model('WithdrawalRequest', withdrawalRequestSchema);

export default WithdrawalRequest;
