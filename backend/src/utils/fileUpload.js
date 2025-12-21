import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';

/**
 * Convert buffer to base64 data URI
 * @param {Buffer} buffer - File buffer
 * @param {string} mimetype - File mimetype
 * @returns {string} - Base64 data URI
 */
export const bufferToDataURI = (buffer, mimetype) => {
    const base64 = buffer.toString('base64');
    return `data:${mimetype};base64,${base64}`;
};

/**
 * Upload file buffer to Cloudinary
 * @param {Buffer} buffer - File buffer
 * @param {string} mimetype - File mimetype
 * @param {string} folder - Cloudinary folder
 * @returns {Promise<object>} - Upload result with URL and public ID
 */
export const uploadFileToCloudinary = async (buffer, mimetype, folder = 'dudung') => {
    try {
        const dataURI = bufferToDataURI(buffer, mimetype);
        const result = await uploadToCloudinary(dataURI, folder);
        return result;
    } catch (error) {
        console.error('Upload file error:', error);
        throw error;
    }
};

/**
 * Delete file from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<object>} - Delete result
 */
export const deleteFileFromCloudinary = async (publicId) => {
    try {
        const result = await deleteFromCloudinary(publicId);
        return result;
    } catch (error) {
        console.error('Delete file error:', error);
        throw error;
    }
};

/**
 * Upload multiple files to Cloudinary
 * @param {Array} files - Array of file objects with buffer and mimetype
 * @param {string} folder - Cloudinary folder
 * @returns {Promise<Array>} - Array of upload results
 */
export const uploadMultipleFilesToCloudinary = async (files, folder = 'dudung') => {
    try {
        const uploadPromises = files.map(file =>
            uploadFileToCloudinary(file.buffer, file.mimetype, folder)
        );
        const results = await Promise.all(uploadPromises);
        return results;
    } catch (error) {
        console.error('Upload multiple files error:', error);
        throw error;
    }
};
