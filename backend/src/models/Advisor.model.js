import mongoose from 'mongoose';

const advisorSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    displayName: {
        type: String,
        required: true,
        trim: true
    },
    specialties: [{
        type: String,
        enum: ['โหราศาสตร์', 'ไพ่ยิปซี', 'เลขศาสตร์', 'ดูดวงความรัก', 'ฮวงจุ้ย', 'ดูลายมือ']
    }],
    description: {
        type: String,
        required: true
    },
    experience: {
        type: Number, // years
        default: 0
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    totalReviews: {
        type: Number,
        default: 0
    },
    pricePerSession: {
        type: Number,
        required: true
    },
    promotionalPrice: {
        type: Number
    },
    isOnline: {
        type: Boolean,
        default: false
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isHot: {
        type: Boolean,
        default: false
    },
    contactMethods: {
        chat: { type: Boolean, default: true },
        phone: { type: Boolean, default: false },
        video: { type: Boolean, default: false }
    },
    availability: [{
        day: {
            type: String,
            enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        },
        slots: [{
            startTime: String,
            endTime: String
        }]
    }],
    totalSessions: {
        type: Number,
        default: 0
    },
    earnings: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

const Advisor = mongoose.model('Advisor', advisorSchema);

export default Advisor;
