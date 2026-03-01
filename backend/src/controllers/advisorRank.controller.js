import AdvisorRank from '../models/AdvisorRank.model.js';
import Advisor from '../models/Advisor.model.js';

// Default ranks for initialization
const DEFAULT_RANKS = [
    { level: 1, name: 'หมอใหม่ไฟแรง', requiredSessions: 0, revenueShare: 50, color: 'gray' },
    { level: 2, name: 'ดาวรุ่ง', requiredSessions: 50, revenueShare: 55, color: 'blue' },
    { level: 3, name: 'ผู้ชำนาญการ', requiredSessions: 200, revenueShare: 60, color: 'green' },
    { level: 4, name: 'ผู้เชี่ยวชาญ', requiredSessions: 500, revenueShare: 65, color: 'purple' },
    { level: 5, name: 'ขั้นเทพ', requiredSessions: 1000, revenueShare: 70, color: 'red' },
    { level: 6, name: 'ตำนานแห่งวงการ', requiredSessions: 5000, revenueShare: 80, color: 'amber' }
];

export const getRanks = async (req, res) => {
    try {
        let ranks = await AdvisorRank.find().sort({ level: 1 });

        // Initialize if empty
        if (ranks.length === 0) {
            await AdvisorRank.insertMany(DEFAULT_RANKS);
            ranks = await AdvisorRank.find().sort({ level: 1 });
        }

        res.json({
            success: true,
            data: ranks
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const createRank = async (req, res) => {
    try {
        const rank = new AdvisorRank(req.body);
        await rank.save();
        res.status(201).json({
            success: true,
            data: rank
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const updateRank = async (req, res) => {
    try {
        const { id } = req.params;
        const rank = await AdvisorRank.findByIdAndUpdate(id, req.body, { new: true });

        if (!rank) {
            return res.status(404).json({
                success: false,
                message: 'Rank not found'
            });
        }

        // Re-sync all advisors' revenueShare after rank settings change
        const { updateAdvisorRank } = await import('../services/ranking.service.js');
        const allAdvisors = await Advisor.find({}, '_id');
        for (const adv of allAdvisors) {
            await updateAdvisorRank(adv._id);
        }

        res.json({
            success: true,
            data: rank
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteRank = async (req, res) => {
    try {
        const { id } = req.params;
        await AdvisorRank.findByIdAndDelete(id);
        res.json({
            success: true,
            message: 'Rank deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
