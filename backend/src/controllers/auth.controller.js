import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import crypto from 'crypto';
import User from '../models/User.model.js';
import Advisor from '../models/Advisor.model.js';
import { sendWelcomeEmail, sendPasswordResetEmail } from '../services/email.service.js';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// @desc    Google Login/Register
// @route   POST /api/auth/google
// @access  Public
export const googleLogin = async (req, res) => {
    try {
        const { credential, role } = req.body; // credential is the ID token from Google

        if (!credential) {
            return res.status(400).json({ success: false, message: 'Google Token is required' });
        }

        // Verify Google Token
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        const payload = ticket.getPayload();

        const { email, name, picture, sub: googleId } = payload;

        // Check if user exists
        let user = await User.findOne({ email });

        if (user) {
            // User exists - Login
            // Update googleId if not present (merging account)
            if (!user.googleId) {
                user.googleId = googleId;
                if (!user.avatar) user.avatar = picture;
                await user.save();
            }
        } else {
            // User not exists - Register
            // Generate a random password for Google users
            const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

            user = await User.create({
                name,
                email,
                avatar: picture,
                password: randomPassword,
                role: role || 'user',
                googleId,
                registrationMethod: 'google',
                attributes: {
                    isVerified: true // Google emails are verified
                }
            });

            // Send welcome email
            try {
                await sendWelcomeEmail(email, name);
                console.log(`📧 Welcome email sent to ${email} (Google Login)`);
            } catch (error) {
                console.error('❌ Failed to send welcome email:', error);
            }
        }

        // Generate our JWT Token
        const token = generateToken(user._id);

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        res.status(200).json({
            success: true,
            message: 'เข้าสู่ระบบด้วย Google สำเร็จ',
            token,
            user: {
                role: user.role,
                avatar: user.avatar,
                credits: user.credits,
                phone: user.phone,
                advisorId: user.role === 'advisor' ? (await Advisor.findOne({ user: user._id }))?._id : undefined
            }
        });

    } catch (error) {
        console.error('Google Auth Error:', error);
        res.status(400).json({
            success: false,
            message: 'การเข้าสู่ระบบด้วย Google ล้มเหลว',
            error: error.message
        });
    }
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'อีเมลนี้ถูกใช้งานแล้ว'
            });
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password,
            phone,
            role: role || 'user',
            permissions: (role === 'admin' && req.body.permissions) ? req.body.permissions : undefined
        });

        // Send welcome email
        try {
            await sendWelcomeEmail(email, name);
            console.log(`📧 Welcome email sent to ${email} (Register)`);
        } catch (error) {
            console.error('❌ Failed to send welcome email:', error);
        }

        // Generate token
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'สมัครสมาชิกสำเร็จ',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                phone: user.phone,
                credits: user.credits,
                advisorId: undefined // New user won't have advisor record yet usually
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
    try {
        const { email, password, identifier } = req.body;

        // Support both email and identifier (can be email or phone)
        const loginField = email || identifier;

        if (!loginField || !password) {
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอกอีเมลหรือเบอร์โทรศัพท์และรหัสผ่าน'
            });
        }

        // Check if identifier is email or phone
        const isEmail = loginField.includes('@');
        let user;

        if (isEmail) {
            // Login with email
            user = await User.findOne({ email: loginField }).select('+password');
        } else {
            // Login with phone
            user = await User.findOne({ phone: loginField }).select('+password');
        }

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'อีเมล/เบอร์โทรศัพท์หรือรหัสผ่านไม่ถูกต้อง'
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'อีเมล/เบอร์โทรศัพท์หรือรหัสผ่านไม่ถูกต้อง'
            });
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        // If user is advisor, set online status and get advisor ID
        let advisorId = undefined;
        if (user.role === 'advisor') {
            const advisor = await Advisor.findOne({ user: user._id });
            if (advisor) {
                advisor.isOnline = true;
                await advisor.save();
                advisorId = advisor._id;
            }
        }

        // Generate token
        const token = generateToken(user._id);

        res.json({
            success: true,
            message: 'เข้าสู่ระบบสำเร็จ',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                credits: user.credits,
                phone: user.phone,
                advisorId
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req, res) => {
    try {
        // If user is advisor, set offline status
        if (req.user.role === 'advisor') {
            const advisor = await Advisor.findOne({ user: req.user.id });
            if (advisor) {
                advisor.isOnline = false;
                await advisor.save();
            }
        }

        res.json({
            success: true,
            message: 'ออกจากระบบสำเร็จ'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                credits: user.credits,
                phone: user.phone,
                birthDate: user.birthDate,
                advisorId: user.role === 'advisor' ? (await Advisor.findOne({ user: user._id }))?._id : undefined
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: 'กรุณากรอกอีเมล'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: 'รูปแบบอีเมลไม่ถูกต้อง'
            });
        }

        // Find user by email (need to select password field)
        const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

        // Don't reveal if user exists or not (security best practice)
        if (!user) {
            return res.json({
                success: true,
                message: 'หากอีเมลนี้มีอยู่ในระบบ เราจะส่งลิงก์รีเซ็ตรหัสผ่านไปให้'
            });
        }

        // Check if user has password (not social login only)
        if (!user.password) {
            return res.status(400).json({
                success: false,
                message: 'บัญชีนี้ใช้การเข้าสู่ระบบด้วย Google หรือ LINE ไม่สามารถรีเซ็ตรหัสผ่านได้'
            });
        }

        // Get reset token
        const resetToken = user.getResetPasswordToken();
        await user.save({ validateBeforeSave: false });

        // Create reset url
        try {
            await sendPasswordResetEmail(user.email, resetToken);

            res.json({
                success: true,
                message: 'ส่งอีเมลรีเซ็ตรหัสผ่านแล้ว กรุณาตรวจสอบอีเมลของคุณ'
            });
        } catch (error) {
            console.error('Error sending reset email:', error);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });

            return res.status(500).json({
                success: false,
                message: 'ไม่สามารถส่งอีเมลได้ กรุณาลองใหม่อีกครั้ง'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:resetToken
// @access  Public
export const resetPassword = async (req, res) => {
    try {
        const { resetToken } = req.params;
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'
            });
        }

        // Get hashed token
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        // Find user with valid token
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Token ไม่ถูกต้องหรือหมดอายุแล้ว'
            });
        }

        // Set new password
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.json({
            success: true,
            message: 'รีเซ็ตรหัสผ่านสำเร็จ'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
