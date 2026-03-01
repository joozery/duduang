import mongoose from 'mongoose';

const creditPackageSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    credits: {
        type: Number,
        required: true,
        min: 0
    },
    bonus: {
        type: Number,
        default: 0,
        min: 0
    },
    description: {
        type: String,
        default: ''
    },
    icon: {
        type: String,
        enum: ['Zap', 'Star', 'Sparkles', 'Wallet', 'Diamond'],
        default: 'Zap'
    },
    color: {
        type: String,
        default: 'from-blue-500 to-cyan-400' // Store tailwind gradient classes
    },
    tag: {
        type: String, // e.g., 'Best Seller', 'Popular'
        default: null
    },
    isPopular: { // UI Highlight
        type: Boolean,
        default: false
    },
    isBestValue: { // UI Highlight
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    order: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Virtual for total credits
creditPackageSchema.virtual('totalCredits').get(function () {
    return this.credits + (this.bonus || 0);
});

const CreditPackage = mongoose.model('CreditPackage', creditPackageSchema);

export default CreditPackage;
