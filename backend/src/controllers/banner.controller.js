import Banner from '../models/Banner.model.js';
import { uploadFileToCloudinary, deleteFileFromCloudinary } from '../utils/fileUpload.js';

// @desc    Get all active banners (User side)
// @route   GET /api/banners
// @access  Public
export const getActiveBanners = async (req, res) => {
    try {
        const banners = await Banner.find({ isActive: true }).sort({ order: 1 });
        res.status(200).json({ success: true, data: banners });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get all banners (Admin side)
// @route   GET /api/banners/admin
// @access  Private/Admin
export const getAllBanners = async (req, res) => {
    try {
        const banners = await Banner.find().sort({ order: 1, createdAt: -1 });
        res.status(200).json({ success: true, data: banners });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create new banner
// @route   POST /api/banners
// @access  Private/Admin
export const createBanner = async (req, res) => {
    try {
        const { title, subtitle, link, isActive, order, imageUrl: providedImageUrl } = req.body;
        let imageUrl = providedImageUrl;

        // Handle Image Upload if file is present
        if (req.file) {
            const result = await uploadFileToCloudinary(
                req.file.buffer,
                req.file.mimetype,
                'dudung/banners'
            );
            imageUrl = result.url;
        }

        if (!imageUrl) {
            // return res.status(400).json({ success: false, message: 'Image is required' });
        }

        const banner = await Banner.create({
            title,
            subtitle,
            imageUrl,
            link,
            order: order ? parseInt(order) : 0,
            isActive: isActive === 'true' || isActive === true,
            createdBy: req.user._id
        });

        res.status(201).json({ success: true, data: banner });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update banner
// @route   PUT /api/banners/:id
// @access  Private/Admin
export const updateBanner = async (req, res) => {
    try {
        const { title, subtitle, link, isActive, order, imageUrl: providedImageUrl } = req.body;
        let banner = await Banner.findById(req.params.id);

        if (!banner) {
            return res.status(404).json({ success: false, message: 'Banner not found' });
        }

        let imageUrl = providedImageUrl || banner.imageUrl;

        // Handle Image Upload if new file is present
        if (req.file) {
            // Delete old image if it's from Cloudinary (optional optimization)
            // if (banner.imageUrl.includes('cloudinary')) ...

            const result = await uploadFileToCloudinary(
                req.file.buffer,
                req.file.mimetype,
                'dudung/banners'
            );
            imageUrl = result.url;
        }

        banner.title = title !== undefined ? title : banner.title;
        banner.subtitle = subtitle !== undefined ? subtitle : banner.subtitle;
        banner.link = link !== undefined ? link : banner.link;
        banner.imageUrl = imageUrl;
        if (isActive !== undefined) banner.isActive = isActive;
        if (order !== undefined) banner.order = order;

        await banner.save();

        res.status(200).json({ success: true, data: banner });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete banner
// @route   DELETE /api/banners/:id
// @access  Private/Admin
export const deleteBanner = async (req, res) => {
    try {
        const banner = await Banner.findById(req.params.id);

        if (!banner) {
            return res.status(404).json({ success: false, message: 'Banner not found' });
        }

        await banner.deleteOne();
        res.status(200).json({ success: true, message: 'Banner deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Reorder banners
// @route   PUT /api/banners/reorder
// @access  Private/Admin
export const reorderBanners = async (req, res) => {
    try {
        const { orderedIds } = req.body; // Array of IDs in new order

        if (!orderedIds || !Array.isArray(orderedIds)) {
            return res.status(400).json({ success: false, message: 'Invalid data' });
        }

        const updates = orderedIds.map((id, index) => {
            return Banner.findByIdAndUpdate(id, { order: index });
        });

        await Promise.all(updates);

        res.status(200).json({ success: true, message: 'Banners reordered' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
