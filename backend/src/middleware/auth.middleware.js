import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

export const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'กรุณาเข้าสู่ระบบ'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id);
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token ไม่ถูกต้อง'
        });
    }
};

export const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'สำหรับผู้ดูแลระบบเท่านั้น'
        });
    }
};

export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่มีสิทธิ์เข้าถึง'
            });
        }
        next();
    };
};

export const checkPermission = (resource, action) => {
    return (req, res, next) => {
        // Only check permissions for admins
        if (req.user.role !== 'admin') {
            return next(); // Or deny if strict
        }

        // If permissions field is empty or undefined, assume Super Admin (Full Access)
        // This is important for existing admins
        if (!req.user.permissions || req.user.permissions.size === 0) {
            return next();
        }

        const resourcePermissions = req.user.permissions.get(resource);

        if (!resourcePermissions) {
            return res.status(403).json({
                success: false,
                message: `ไม่มีสิทธิ์เข้าถึงส่วนนี้ (${resource})`
            });
        }

        // Check specific action (view, create, edit, delete)
        if (!resourcePermissions[action]) {
            return res.status(403).json({
                success: false,
                message: `ไม่มีสิทธิ์ดำเนินการนี้ (${action} ${resource})`
            });
        }

        next();
    };
};
