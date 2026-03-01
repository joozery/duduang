import mongoose from 'mongoose';

const siteSettingSchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        enum: ['privacy_policy', 'terms_of_service', 'about_us', 'contact_info', 'advisor_policy']
    },
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    lastUpdatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

export default mongoose.model('SiteSetting', siteSettingSchema);
