import Broadcast from '../models/Broadcast.model.js';
import User from '../models/User.model.js';

// @desc    Get all broadcasts
// @route   GET /api/broadcasts
// @access  Public
export const getBroadcasts = async (req, res) => {
    try {
        const { category, active = 'true' } = req.query;

        const query = {};
        if (category && category !== 'all') {
            query.category = category;
        }
        if (active === 'true') {
            query.isActive = true;
            query.expiresAt = { $gt: new Date() };
        }

        const broadcasts = await Broadcast.find(query)
            .populate('user', 'name avatar')
            .populate('responses.advisor', 'name avatar')
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({ success: true, data: broadcasts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get single broadcast
// @route   GET /api/broadcasts/:id
// @access  Public
export const getBroadcast = async (req, res) => {
    try {
        const broadcast = await Broadcast.findById(req.params.id)
            .populate('user', 'name avatar')
            .populate('responses.advisor', 'name avatar role');

        if (!broadcast) {
            return res.status(404).json({ success: false, message: 'Broadcast not found' });
        }

        res.json({ success: true, data: broadcast });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create broadcast
// @route   POST /api/broadcasts
// @access  Private
export const createBroadcast = async (req, res) => {
    try {
        const { title, description, category, durationDays = 7 } = req.body;
        const BROADCAST_PRICE = 50; // ราคาโพสต์บรอดแคสต์ (เครดิต)

        // ตรวจสอบเครดิต
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'ไม่พบผู้ใช้' });
        }

        if ((user.credits || 0) < BROADCAST_PRICE) {
            return res.status(400).json({
                success: false,
                message: `เครดิตไม่เพียงพอ ต้องการ ${BROADCAST_PRICE} เครดิต แต่คุณมี ${user.credits || 0} เครดิต`
            });
        }

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + durationDays);

        const broadcast = await Broadcast.create({
            user: req.user._id,
            title,
            description,
            category,
            expiresAt
        });

        // หักเครดิต
        user.credits = (user.credits || 0) - BROADCAST_PRICE;
        await user.save();

        res.status(201).json({
            success: true,
            data: broadcast,
            message: `โพสต์สำเร็จ หักเครดิต ${BROADCAST_PRICE} เครดิต คงเหลือ ${user.credits} เครดิต`
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Add response to broadcast
// @route   POST /api/broadcasts/:id/responses
// @access  Private (Advisor only)
// @desc    Add response to broadcast
// @route   POST /api/broadcasts/:id/responses
// @access  Private (Advisor only)
export const addResponse = async (req, res) => {
    try {
        const { message } = req.body;
        const RESPONSE_PRICE = 10; // ราคาค่าตอบกลับ (เครดิต)

        // Find broadcast
        const broadcast = await Broadcast.findById(req.params.id);
        if (!broadcast) {
            return res.status(404).json({ success: false, message: 'ไม่พบรายการประกาศ' });
        }

        if (!broadcast.isActive || broadcast.expiresAt < new Date()) {
            return res.status(400).json({ success: false, message: 'รายการประกาศหมดอายุแล้ว' });
        }

        // Check advisor credits
        const advisor = await User.findById(req.user._id);
        if ((advisor.credits || 0) < RESPONSE_PRICE) {
            return res.status(400).json({ 
                success: false, 
                message: `เครดิตไม่เพียงพอสำหรับการติดต่อ ต้องการ ${RESPONSE_PRICE} เครดิต (มี ${advisor.credits || 0} เครดิต)` 
            });
        }

        // Add response
        broadcast.responses.push({
            advisor: req.user._id,
            message
        });

        await broadcast.save();
        
        // Deduct credits from advisor
        advisor.credits = (advisor.credits || 0) - RESPONSE_PRICE;
        await advisor.save();

        await broadcast.populate('responses.advisor', 'name avatar role');

        res.json({ 
            success: true, 
            data: broadcast,
            message: `ส่งข้อความสำเร็จ! หักเครดิต ${RESPONSE_PRICE} เครดิต`
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Delete broadcast
// @route   DELETE /api/broadcasts/:id
// @access  Private (Owner or Admin)
export const deleteBroadcast = async (req, res) => {
    try {
        const broadcast = await Broadcast.findById(req.params.id);

        if (!broadcast) {
            return res.status(404).json({ success: false, message: 'Broadcast not found' });
        }

        // Check ownership or admin
        if (broadcast.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        await broadcast.deleteOne();
        res.json({ success: true, message: 'Broadcast deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
