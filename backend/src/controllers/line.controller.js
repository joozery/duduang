import axios from 'axios';
import User from '../models/User.model.js';
import Advisor from '../models/Advisor.model.js';
import jwt from 'jsonwebtoken';

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// @desc    LINE Login - Get authorization URL
// @route   GET /api/auth/line/url
// @access  Public
export const getLineAuthUrl = async (req, res) => {
    try {
        const LINE_CHANNEL_ID = process.env.LINE_CHANNEL_ID;
        const LINE_REDIRECT_URI = process.env.LINE_REDIRECT_URI || `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/line/callback`;
        const LINE_SCOPE = 'profile openid email';
        const state = Math.random().toString(36).substring(7); // CSRF protection

        const authUrl = `https://access.line.me/oauth2/v2.1/authorize?` +
            `response_type=code&` +
            `client_id=${LINE_CHANNEL_ID}&` +
            `redirect_uri=${encodeURIComponent(LINE_REDIRECT_URI)}&` +
            `state=${state}&` +
            `scope=${LINE_SCOPE}`;

        res.json({
            success: true,
            authUrl,
            state
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    LINE Login - Handle callback
// @route   POST /api/auth/line/callback
// @access  Public
export const lineCallback = async (req, res) => {
    try {
        const { code, state } = req.body;
        const LINE_CHANNEL_ID = process.env.LINE_CHANNEL_ID;
        const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET;
        const LINE_REDIRECT_URI = process.env.LINE_REDIRECT_URI || `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/line/callback`;

        if (!code) {
            return res.status(400).json({
                success: false,
                message: 'Authorization code is required'
            });
        }

        // Exchange code for access token
        const tokenResponse = await axios.post('https://api.line.me/oauth2/v2.1/token', 
            new URLSearchParams({
                grant_type: 'authorization_code',
                code: code,
                redirect_uri: LINE_REDIRECT_URI,
                client_id: LINE_CHANNEL_ID,
                client_secret: LINE_CHANNEL_SECRET
            }),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );

        const { access_token, id_token } = tokenResponse.data;

        // Verify and decode ID token to get user info
        const profileResponse = await axios.get('https://api.line.me/v2/profile', {
            headers: {
                'Authorization': `Bearer ${access_token}`
            }
        });

        const lineProfile = profileResponse.data;
        const { userId, displayName, pictureUrl } = lineProfile;

        // Check if user exists by LINE ID
        let user = await User.findOne({ lineId: userId });

        if (user) {
            // Update existing user
            user.lineAccessToken = access_token;
            user.lastLogin = new Date();
            if (pictureUrl && !user.avatar) {
                user.avatar = pictureUrl;
            }
            await user.save();
        } else {
            // Check if email exists (if LINE provides email)
            const email = lineProfile.email || `${userId}@line.me`;
            const existingUser = await User.findOne({ email });

            if (existingUser) {
                // Link LINE account to existing user
                existingUser.lineId = userId;
                existingUser.lineAccessToken = access_token;
                existingUser.lastLogin = new Date();
                if (pictureUrl && !existingUser.avatar) {
                    existingUser.avatar = pictureUrl;
                }
                await existingUser.save();
                user = existingUser;
            } else {
                // Create new user
                user = await User.create({
                    name: displayName || 'LINE User',
                    email: email,
                    lineId: userId,
                    lineAccessToken: access_token,
                    avatar: pictureUrl || null,
                    registrationMethod: 'line',
                    role: 'user',
                    password: Math.random().toString(36) + Date.now().toString(36) // Random password for LINE users
                });
            }
        }

        // If user is advisor, set online status
        if (user.role === 'advisor') {
            const advisor = await Advisor.findOne({ user: user._id });
            if (advisor) {
                advisor.isOnline = true;
                await advisor.save();
            }
        }

        // Generate JWT token
        const token = generateToken(user._id);

        res.json({
            success: true,
            message: 'เข้าสู่ระบบด้วย LINE สำเร็จ',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                credits: user.credits,
                phone: user.phone
            }
        });
    } catch (error) {
        console.error('LINE callback error:', error.response?.data || error.message);
        
        // Handle specific LINE API errors
        if (error.response?.data?.error === 'invalid_grant') {
            return res.status(400).json({
                success: false,
                message: 'Authorization code หมดอายุหรือถูกใช้ไปแล้ว กรุณาลองใหม่อีกครั้ง'
            });
        }
        
        if (error.response?.data?.error === 'invalid_client') {
            return res.status(400).json({
                success: false,
                message: 'LINE Channel ID หรือ Secret ไม่ถูกต้อง'
            });
        }

        res.status(500).json({
            success: false,
            message: error.response?.data?.error_description || error.response?.data?.error || error.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบด้วย LINE'
        });
    }
};

