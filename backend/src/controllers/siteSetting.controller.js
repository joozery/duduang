import SiteSetting from '../models/SiteSetting.model.js';

// @desc    Get all site settings or specific setting by key
// @route   GET /api/site-settings
// @route   GET /api/site-settings/:key
// @access  Public
export const getSiteSettings = async (req, res) => {
    try {
        const { key } = req.params;

        if (key) {
            const setting = await SiteSetting.findOne({ key });
            if (!setting) {
                return res.status(404).json({ success: false, message: 'Setting not found' });
            }
            return res.json({ success: true, data: setting });
        }

        const settings = await SiteSetting.find();
        res.json({ success: true, data: settings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update site setting
// @route   PUT /api/site-settings/:key
// @access  Private/Admin
export const updateSiteSetting = async (req, res) => {
    try {
        const { key } = req.params;
        const { title, content } = req.body;

        let setting = await SiteSetting.findOne({ key });

        if (setting) {
            setting.title = title || setting.title;
            setting.content = content || setting.content;
            setting.lastUpdatedBy = req.user._id;
            await setting.save();
        } else {
            setting = await SiteSetting.create({
                key,
                title,
                content,
                lastUpdatedBy: req.user._id
            });
        }

        res.json({ success: true, data: setting });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
