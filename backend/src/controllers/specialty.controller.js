import Specialty from '../models/Specialty.model.js';

// @desc    Get all specialties
// @route   GET /api/specialties
// @access  Public
export const getSpecialties = async (req, res) => {
    try {
        // Query active only for public, but admin might want all (we can handle that later or client-side)
        // For now return all
        let specialties = await Specialty.find().sort({ order: 1, createdAt: -1 });

        // Auto-seed if empty (Migration from enum)
        if (specialties.length === 0) {
            const defaults = ['โหราศาสตร์', 'ไพ่ยิปซี', 'เลขศาสตร์', 'ดูดวงความรัก', 'ฮวงจุ้ย', 'ดูลายมือ'];
            // Create sequentially to keep order or Promise.all
            await Specialty.insertMany(defaults.map(name => ({ name })));
            specialties = await Specialty.find().sort({ createdAt: 1 });
        }

        res.json({
            success: true,
            data: specialties
        });
    } catch (error) {
        console.error('Get Specialties Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Create specialty
// @route   POST /api/specialties
// @access  Private/Admin
export const createSpecialty = async (req, res) => {
    try {
        const { name, category, description, isActive } = req.body;

        const exists = await Specialty.findOne({ name });
        if (exists) {
            return res.status(400).json({ success: false, message: 'ชื่อความเชี่ยวชาญนี้มีอยู่แล้ว' });
        }

        const specialty = await Specialty.create({
            name,
            category: category || 'ทั่วไป',
            description,
            isActive: isActive !== undefined ? isActive : true
        });

        res.status(201).json({
            success: true,
            data: specialty,
            message: 'เพิ่มความเชี่ยวชาญสำเร็จ'
        });
    } catch (error) {
        console.error('Create Specialty Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Update specialty
// @route   PUT /api/specialties/:id
// @access  Private/Admin
export const updateSpecialty = async (req, res) => {
    try {
        const { name, category, description, isActive } = req.body;
        const specialty = await Specialty.findById(req.params.id);

        if (!specialty) {
            return res.status(404).json({ success: false, message: 'ไม่พบรายการ' });
        }

        specialty.name = name || specialty.name;
        specialty.category = category || specialty.category;
        specialty.description = description !== undefined ? description : specialty.description;
        specialty.isActive = isActive !== undefined ? isActive : specialty.isActive;

        await specialty.save();

        res.json({
            success: true,
            data: specialty,
            message: 'อัปเดตสำเร็จ'
        });
    } catch (error) {
        console.error('Update Specialty Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Delete specialty
// @route   DELETE /api/specialties/:id
// @access  Private/Admin
export const deleteSpecialty = async (req, res) => {
    try {
        const specialty = await Specialty.findById(req.params.id);

        if (!specialty) {
            return res.status(404).json({ success: false, message: 'ไม่พบรายการ' });
        }

        await specialty.deleteOne();

        res.json({
            success: true,
            message: 'ลบสำเร็จ'
        });
    } catch (error) {
        console.error('Delete Specialty Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};
