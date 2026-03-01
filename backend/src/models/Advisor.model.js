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
        trim: true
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
    },
    rank: {
        type: String,
        default: 'หมอใหม่ไฟแรง'
    },
    revenueShare: {
        type: Number,
        default: 60
    },
    totalUniqueClients: {
        type: Number,
        default: 0
    },
    views: {
        type: Number,
        default: 0
    },
    // Documents for verification
    coverImageUrl: {
        type: String
    },
    idCardUrl: {
        type: String
    },
    selfieWithIdCardUrl: {
        type: String
    },
    certificateUrl: {
        type: String
    },
    // Quick question service
    quickQuestion: {
        type: String
    },
    quickQuestionPrice: {
        type: Number,
        default: 0
    },
    // Trial session
    trialSession: {
        type: Boolean,
        default: false
    },
    trialSessionPrice: {
        type: Number,
        default: 0
    },
    // Fortune telling rules
    fortuneTellingRules: {
        type: String,
        default: ''
    },
    // Wallet
    credits: {
        type: Number,
        default: 0
    },
    currentBalance: {
        type: Number,
        default: 0
    },
    bankDetails: {
        bankName: String,
        accountNumber: String,
        accountName: String
    },
    googleMapLink: {
        type: String,
        default: ''
    },
    lineId: {
        type: String,
        default: ''
    },
    sessionDuration: { type: Number, default: 30 },
    videoPrice: { type: Number, default: 0 },
    phonePrice: { type: Number, default: 0 },
    // Category 2: Trial Live/Voice (10 mins)
    enableTrial: { type: Boolean, default: false },
    trialPrice: { type: Number, default: 0 },
    // Category 3: Quick Questions
    quickQuestionPrice: { type: Number, default: 0 },
    // Category 4: Other Specialized Services
    enableOtherService: { type: Boolean, default: false },
    otherServicePrice: { type: Number, default: 0 },
    // Category 4: Other Specialized Services - Per-specialty pricing
    otherServicePrices: [{
        specialty: String, // Specialty name or ID
        price: Number
    }],
    // Backward compatibility
    trialSession: { type: Boolean, default: false },
    trialSessionPrice: { type: Number, default: 0 }
}, { timestamps: true });

const Advisor = mongoose.model('Advisor', advisorSchema);

export default Advisor;
