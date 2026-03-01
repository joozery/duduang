import User from '../models/User.model.js';
import { getIO } from '../socket.js';

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
    try {
        const { role } = req.query;

        // Build query
        const query = {};
        if (role) {
            query.role = role;
        }

        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        console.error('Error getting users:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้'
        });
    }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบผู้ใช้'
            });
        }

        res.json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Error getting user:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้'
        });
    }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private
export const updateUser = async (req, res) => {
    try {
        const { name, email, role, credits, avatar } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบผู้ใช้'
            });
        }

        // Check if user can update (own profile or admin)
        if (req.user.role !== 'admin' && req.user._id.toString() !== user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'คุณไม่มีสิทธิ์แก้ไขข้อมูลนี้'
            });
        }

        // Update fields
        if (name) user.name = name;
        if (email) user.email = email;
        if (role && req.user.role === 'admin') user.role = role;
        if (avatar) user.avatar = avatar; // Allow updating avatar

        // Update credits (only admin can do this)
        if (credits !== undefined && req.user.role === 'admin') {
            user.credits = parseFloat(credits);
        }

        // Update permissions (only admin can do this)
        if (req.body.permissions && req.user.role === 'admin' && user.role === 'admin') {
            user.permissions = req.body.permissions;
        }

        await user.save();

        // Emit socket event if credits were updated
        if (credits !== undefined && req.user.role === 'admin') {
            try {
                const io = getIO();
                io.emit('credits-updated', {
                    userId: user._id.toString(),
                    credits: user.credits
                });
                console.log(`📢 Emitted credits-updated event for user ${user._id}: ${user.credits} credits`);
            } catch (socketError) {
                console.error('Error emitting credits-updated event:', socketError);
                // Don't fail the request if socket emit fails
            }
        }

        res.json({
            success: true,
            message: 'อัปเดตข้อมูลผู้ใช้สำเร็จ',
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                credits: user.credits
            }
        });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการอัปเดตข้อมูลผู้ใช้'
        });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบผู้ใช้'
            });
        }

        // Prevent deleting yourself
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'ไม่สามารถลบบัญชีของตัวเองได้'
            });
        }

        await user.deleteOne();

        res.json({
            success: true,
            message: 'ลบผู้ใช้สำเร็จ'
        });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการลบผู้ใช้'
        });
    }
};

// @desc    Toggle favorite advisor
// @route   PUT /api/users/favorites/:advisorId
// @access  Private
export const toggleFavorite = async (req, res) => {
    // Toggle Favorite
    try {
        const advisorId = req.params.advisorId;
        console.log(`❤️ Toggling favorite for advisorId: ${advisorId} by user: ${req.user._id}`);

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Initialize favorites array if it doesn't exist
        if (!user.favorites) {
            user.favorites = [];
        }

        // Check if advisorId is already in favorites
        const favoriteIndex = user.favorites.findIndex(id => id.toString() === advisorId);
        const isFavorite = favoriteIndex !== -1;

        console.log(`Current favorite status: ${isFavorite}, Favorites:`, user.favorites);

        if (isFavorite) {
            // Remove from favorites
            user.favorites.splice(favoriteIndex, 1);
            console.log('Removed from favorites');
        } else {
            // Add to favorites
            user.favorites.push(advisorId);
            console.log('Added to favorites');
        }

        await user.save();
        console.log('User saved. New favorites:', user.favorites);

        res.json({
            success: true,
            isFavorite: !isFavorite,
            message: !isFavorite ? 'เพิ่มในรายการโปรดแล้ว' : 'ลบออกจากรายการโปรดแล้ว'
        });
    } catch (error) {
        console.error('Error toggling favorite:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Get user favorites
// @route   GET /api/users/favorites
// @access  Private
export const getFavorites = async (req, res) => {
    try {
        console.log(`🔍 Fetching favorites for user: ${req.user._id}`);
        const user = await User.findById(req.user._id).populate({
            path: 'favorites',
            populate: { path: 'user', select: 'name avatar' } // Populate user info of advisor
        });

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        console.log(`Found ${user.favorites?.length || 0} favorites`);
        // Log raw IDs vs populated objects if needed
        // console.log('Favorites data:', JSON.stringify(user.favorites, null, 2));

        res.json({
            success: true,
            data: user.favorites || []
        });
    } catch (error) {
        console.error('Error fetching favorites:', error);
        // Return empty array on error to prevent UI crash
        res.json({ success: true, data: [] });
    }
};

// @desc    Check if advisor is in favorites
// @route   GET /api/users/favorites/check/:advisorId
// @access  Private
export const checkFavoriteStatus = async (req, res) => {
    try {
        const advisorId = req.params.advisorId;
        const user = await User.findById(req.user._id);

        if (!user || !user.favorites) {
            return res.json({ success: true, isFavorite: false });
        }

        const isFavorite = user.favorites.some(id => id && id.toString() === advisorId);

        console.log(`🔎 Checking favorite status for ${advisorId}: ${isFavorite}`);

        res.json({
            success: true,
            isFavorite
        });
    } catch (error) {
        console.error('Error checking favorite status:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};
