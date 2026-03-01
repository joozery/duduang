import mongoose from 'mongoose';

const advisorRankSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    level: {
        type: Number,
        required: true,
        unique: true
    }, // 1 - Lowest, Higher number = Higher Rank
    requiredSessions: {
        type: Number,
        default: 0
    },
    revenueShare: {
        type: Number,
        default: 50,
        min: 0,
        max: 100
    },
    icon: {
        type: String,
        default: 'Crown'
    },
    color: {
        type: String,
        default: 'amber'
    }
}, {
    timestamps: true
});

export default mongoose.model('AdvisorRank', advisorRankSchema);
