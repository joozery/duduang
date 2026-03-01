import CreditSettings from '../models/CreditSettings.model.js';

// Get current credit settings
export const getCreditSettings = async (req, res) => {
    try {
    const settings = await CreditSettings.getActiveSettings();
    
        res.json({
            success: true,
            data: settings
        });
    } catch (error) {
        console.error('Error getting credit settings:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลการตั้งค่าเครดิต'
        });
    }
};

// Update credit settings
export const updateCreditSettings = async (req, res) => {
    try {
        const { creditsPerBaht, minPurchaseAmount, maxPurchaseAmount, bonusRates } = req.body;
        
        // Validate
        if (creditsPerBaht && (creditsPerBaht <= 0 || creditsPerBaht > 100)) {
            return res.status(400).json({
                success: false,
                message: 'อัตราเครดิตต่อบาทต้องอยู่ระหว่าง 0.1 - 100'
            });
        }
        
        if (minPurchaseAmount && minPurchaseAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'จำนวนเงินขั้นต่ำต้องมากกว่า 0'
            });
        }
        
        if (maxPurchaseAmount && maxPurchaseAmount <= minPurchaseAmount) {
            return res.status(400).json({
                success: false,
                message: 'จำนวนเงินสูงสุดต้องมากกว่าจำนวนเงินขั้นต่ำ'
            });
        }
        
        // Get current active settings
        let settings = await CreditSettings.findOne({ isActive: true });
        
        if (!settings) {
            // Create new settings
            settings = await CreditSettings.create({
                creditsPerBaht: creditsPerBaht || 2,
                minPurchaseAmount: minPurchaseAmount || 100,
                maxPurchaseAmount: maxPurchaseAmount || 10000,
                bonusRates: bonusRates || [],
                updatedBy: req.user.id
            });
        } else {
            // Deactivate old settings
            settings.isActive = false;
            await settings.save();
            
            // Create new active settings
            settings = await CreditSettings.create({
                creditsPerBaht: creditsPerBaht !== undefined ? creditsPerBaht : settings.creditsPerBaht,
                minPurchaseAmount: minPurchaseAmount !== undefined ? minPurchaseAmount : settings.minPurchaseAmount,
                maxPurchaseAmount: maxPurchaseAmount !== undefined ? maxPurchaseAmount : settings.maxPurchaseAmount,
                bonusRates: bonusRates || settings.bonusRates,
                updatedBy: req.user.id
            });
        }
        
        res.json({
            success: true,
            message: 'อัพเดทการตั้งค่าเครดิตสำเร็จ',
            data: settings
        });
    } catch (error) {
        console.error('Error updating credit settings:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการอัพเดทการตั้งค่าเครดิต'
        });
    }
};

// Calculate credits preview
export const calculateCreditsPreview = async (req, res) => {
    try {
        const { bahtAmount } = req.query;
        
        if (!bahtAmount || parseFloat(bahtAmount) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'กรุณาระบุจำนวนเงิน'
            });
        }
        
        const settings = await CreditSettings.getActiveSettings();
        const result = settings.calculateCredits(parseFloat(bahtAmount));
        
        res.json({
            success: true,
            data: {
                bahtAmount: parseFloat(bahtAmount),
                ...result,
                rate: settings.creditsPerBaht
            }
        });
    } catch (error) {
        console.error('Error calculating credits preview:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการคำนวณเครดิต'
        });
    }
};

// Get credit settings history
export const getCreditSettingsHistory = async (req, res) => {
    try {
        const settings = await CreditSettings.find()
            .sort({ createdAt: -1 })
            .populate('updatedBy', 'name email')
            .limit(50);
        
        res.json({
            success: true,
            data: settings
        });
    } catch (error) {
        console.error('Error getting credit settings history:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงประวัติการตั้งค่า'
        });
    }
};

