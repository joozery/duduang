
import Advisor from '../models/Advisor.model.js';
import Booking from '../models/Booking.model.js';
import AdvisorRank from '../models/AdvisorRank.model.js';

// Fallback ranks if DB is empty
const DEFAULT_RANKS = [
    { name: 'หมอใหม่ไฟแรง', requiredSessions: 0, revenueShare: 50 },
    { name: 'ดาวรุ่ง', requiredSessions: 50, revenueShare: 55 },
    { name: 'ผู้ชำนาญการ', requiredSessions: 200, revenueShare: 60 },
    { name: 'ผู้เชี่ยวชาญ', requiredSessions: 500, revenueShare: 65 },
    { name: 'ขั้นเทพ', requiredSessions: 1000, revenueShare: 70 },
    { name: 'ตำนานแห่งวงการ', requiredSessions: 5000, revenueShare: 80 }
];

export const updateAdvisorRank = async (advisorId) => {
    try {
        const advisor = await Advisor.findById(advisorId);
        if (!advisor) return;

        // Load ranks from DB (admin-configured values)
        let dbRanks = await AdvisorRank.find().sort({ level: 1 });
        const ranks = dbRanks.length > 0 ? dbRanks : DEFAULT_RANKS;

        // Total completed sessions
        const totalSessions = await Booking.countDocuments({
            advisor: advisorId,
            status: 'completed'
        });

        // Count Unique Clients
        const clients = await Booking.distinct('user', {
            advisor: advisorId,
            status: 'completed'
        });
        const uniqueClientsCount = clients.length;

        console.log(`📊 Advisor ${advisor.displayName} Stats:`, {
            totalSessions,
            uniqueClientsCount,
        });

        // Determine rank by requiredSessions (highest qualifying rank)
        let newRank = ranks[0];
        for (let i = ranks.length - 1; i >= 0; i--) {
            const r = ranks[i];
            const required = r.requiredSessions ?? r.level ?? 0;
            if (totalSessions >= required) {
                newRank = r;
                break;
            }
        }

        const newRevenueShare = newRank.revenueShare;
        const newRankName = newRank.name;

        // Update Advisor if changed
        if (advisor.rank !== newRankName ||
            advisor.revenueShare !== newRevenueShare ||
            advisor.totalUniqueClients !== uniqueClientsCount) {

            advisor.rank = newRankName;
            advisor.revenueShare = newRevenueShare;
            advisor.totalUniqueClients = uniqueClientsCount;
            advisor.totalSessions = totalSessions;

            await advisor.save();
            console.log(`🏆 Advisor Rank Updated: ${newRankName} (${newRevenueShare}%)`);
        }

    } catch (error) {
        console.error('Error updating advisor rank:', error);
    }
};
