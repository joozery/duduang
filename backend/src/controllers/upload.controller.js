import { uploadFileToCloudinary } from '../utils/fileUpload.js';

/**
 * Upload single image
 * @route POST /api/upload/image
 */
export const uploadImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const folder = req.body.folder || 'dudung';
        const result = await uploadFileToCloudinary(
            req.file.buffer,
            req.file.mimetype,
            folder
        );

        res.status(200).json({
            success: true,
            message: 'Image uploaded successfully',
            data: {
                url: result.url,
                publicId: result.publicId
            }
        });
    } catch (error) {
        console.error('Upload image error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload image',
            error: error.message
        });
    }
};

/**
 * Upload multiple images
 * @route POST /api/upload/images
 */
export const uploadMultipleImages = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        const folder = req.body.folder || 'dudung';
        const uploadPromises = req.files.map(file =>
            uploadFileToCloudinary(file.buffer, file.mimetype, folder)
        );

        const results = await Promise.all(uploadPromises);

        res.status(200).json({
            success: true,
            message: 'Images uploaded successfully',
            data: results
        });
    } catch (error) {
        console.error('Upload multiple images error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload images',
            error: error.message
        });
    }
};

/**
 * Upload advisor registration documents
 * @route POST /api/upload/advisor-documents
 */
export const uploadAdvisorDocuments = async (req, res) => {
    try {
        if (!req.files) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        const results = {};

        // Upload profile image
        if (req.files.profileImage && req.files.profileImage[0]) {
            const profileResult = await uploadFileToCloudinary(
                req.files.profileImage[0].buffer,
                req.files.profileImage[0].mimetype,
                'dudung/advisors/profiles'
            );
            results.profileImage = profileResult;
        }

        // Upload ID card
        if (req.files.idCard && req.files.idCard[0]) {
            const idCardResult = await uploadFileToCloudinary(
                req.files.idCard[0].buffer,
                req.files.idCard[0].mimetype,
                'dudung/advisors/id-cards'
            );
            results.idCard = idCardResult;
        }

        // Upload certificate (optional)
        if (req.files.certificate && req.files.certificate[0]) {
            const certificateResult = await uploadFileToCloudinary(
                req.files.certificate[0].buffer,
                req.files.certificate[0].mimetype,
                'dudung/advisors/certificates'
            );
            results.certificate = certificateResult;
        }

        res.status(200).json({
            success: true,
            message: 'Documents uploaded successfully',
            data: results
        });
    } catch (error) {
        console.error('Upload advisor documents error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload documents',
            error: error.message
        });
    }
};
