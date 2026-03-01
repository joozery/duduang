import mongoose from 'mongoose';

const creditSettingsSchema = new mongoose.Schema({
    creditsPerBaht: {
        type: Number,
        required: true,
        default: 2, // 2 credits = 1 baht (1000 credits = 500 baht)
        min: 0.1
    },
    minPurchaseAmount: {
        type: Number,
        required: true,
        default: 100,
        min: 1
    },
    maxPurchaseAmount: {
        type: Number,
        required: true,
        default: 10000,
        min: 1
    },
    bonusRates: [{
        minAmount: {
            type: Number,
            required: true
        },
        bonusPercent: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        }
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Ensure only one active settings document
creditSettingsSchema.statics.getActiveSettings = async function() {
    let settings = await this.findOne({ isActive: true });
    if (!settings) {
        // Create default settings if none exist
        settings = await this.create({
            creditsPerBaht: 2,
            minPurchaseAmount: 100,
            maxPurchaseAmount: 10000,
            bonusRates: [
                { minAmount: 500, bonusPercent: 10 },
                { minAmount: 1000, bonusPercent: 20 },
                { minAmount: 2000, bonusPercent: 30 }
            ]
        });
    }
    return settings;
};

// Calculate credits from baht amount
creditSettingsSchema.methods.calculateCredits = function(bahtAmount) {
    const baseCredits = bahtAmount * this.creditsPerBaht;
    
    // Calculate bonus
    let bonus = 0;
    for (let i = this.bonusRates.length - 1; i >= 0; i--) {
        if (bahtAmount >= this.bonusRates[i].minAmount) {
            bonus = Math.floor(baseCredits * (this.bonusRates[i].bonusPercent / 100));
            break;
        }
    }
    
    return {
        baseCredits: Math.floor(baseCredits),
        bonusCredits: bonus,
        totalCredits: Math.floor(baseCredits) + bonus
    };
};

// Calculate baht from credits
creditSettingsSchema.methods.calculateBaht = function(credits) {
    return credits / this.creditsPerBaht;
};

const CreditSettings = mongoose.model('CreditSettings', creditSettingsSchema);

export default CreditSettings;

