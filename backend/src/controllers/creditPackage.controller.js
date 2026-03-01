import CreditPackage from '../models/CreditPackage.model.js';

// @desc    Get all public credit packages
// @route   GET /api/credit-packages
// @access  Public
export const getPublicPackages = async (req, res) => {
    try {
        const packages = await CreditPackage.find({ isActive: true }).sort({ order: 1, price: 1 });
        res.json({ success: true, data: packages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get all packages (Admin)
// @route   GET /api/admin/credit-packages
// @access  Private/Admin
export const getAllPackages = async (req, res) => {
    try {
        const packages = await CreditPackage.find({}).sort({ order: 1, price: 1 });
        res.json({ success: true, data: packages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create a package
// @route   POST /api/admin/credit-packages
// @access  Private/Admin
export const createPackage = async (req, res) => {
    try {
        const newPackage = await CreditPackage.create(req.body);
        res.status(201).json({ success: true, data: newPackage });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Update a package
// @route   PUT /api/admin/credit-packages/:id
// @access  Private/Admin
export const updatePackage = async (req, res) => {
    try {
        const updatedPackage = await CreditPackage.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedPackage) {
            return res.status(404).json({ success: false, message: 'Package not found' });
        }
        res.json({ success: true, data: updatedPackage });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Delete a package
// @route   DELETE /api/admin/credit-packages/:id
// @access  Private/Admin
export const deletePackage = async (req, res) => {
    try {
        const pkg = await CreditPackage.findByIdAndDelete(req.params.id);
        if (!pkg) {
            return res.status(404).json({ success: false, message: 'Package not found' });
        }
        res.json({ success: true, message: 'Package removed' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update setting (Generic Credit Rate)
// Note: If you want a global rate setting (e.g., 1 THB = 1 Credit), 
// it's better stored in a separate 'SystemSetting' model. 
// For now, custom amount logic is usually handled on frontend or hardcoded as 1:1, 
// or we can add a simple API to get that rate.
