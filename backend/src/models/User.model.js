import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'กรุณากรอกชื่อ'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'กรุณากรอกอีเมล'],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: function () {
            return !this.lineId; // Password not required if LINE login
        },
        minlength: 6,
        select: false
    },
    lineId: {
        type: String,
        unique: true,
        sparse: true // Allow multiple null values
    },
    lineAccessToken: {
        type: String,
        select: false
    },
    registrationMethod: {
        type: String,
        enum: ['form', 'google', 'line'],
        default: 'form'
    },
    role: {
        type: String,
        enum: ['user', 'advisor', 'admin'],
        default: 'user'
    },
    permissions: {
        type: Map,
        of: {
            view: { type: Boolean, default: false },
            create: { type: Boolean, default: false },
            edit: { type: Boolean, default: false },
            delete: { type: Boolean, default: false }
        },
        default: {}
    },
    avatar: {
        type: String,
        default: null
    },
    phone: {
        type: String,
        trim: true
    },
    favorites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Advisor'
    }],
    credits: {
        type: Number,
        default: 0
    },
    birthDate: {
        type: Date
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date
    },
    resetPasswordToken: {
        type: String,
        select: false
    },
    resetPasswordExpire: {
        type: Date,
        select: false
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Generate and hash password reset token
userSchema.methods.getResetPasswordToken = function () {
    // Generate token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // Hash token and set to resetPasswordToken field
    this.resetPasswordToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

    // Set expire (10 minutes)
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    return resetToken;
};

const User = mongoose.model('User', userSchema);

export default User;
