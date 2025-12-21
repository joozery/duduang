import Article from '../models/Article.model.js';
import mongoose from 'mongoose';
import { uploadFileToCloudinary, deleteFileFromCloudinary } from '../utils/fileUpload.js';

/**
 * Get all articles
 * @route GET /api/articles
 */
export const getArticles = async (req, res) => {
    try {
        const { category, tag, featured, published, search, page = 1, limit = 10 } = req.query;

        const query = {};

        if (category) query.category = category;
        if (tag) query.tags = tag;
        if (featured !== undefined) query.isFeatured = featured === 'true';
        if (published !== undefined) query.isPublished = published === 'true';
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { excerpt: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        const articles = await Article.find(query)
            .populate('author', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Article.countDocuments(query);

        res.status(200).json({
            success: true,
            data: articles,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get articles error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get articles',
            error: error.message
        });
    }
};

/**
 * Get single article by ID or slug
 * @route GET /api/articles/:id
 */
export const getArticle = async (req, res) => {
    try {
        const { id } = req.params;

        let article;
        if (mongoose.Types.ObjectId.isValid(id)) {
            article = await Article.findById(id).populate('author', 'name email');
        } else {
            article = await Article.findOne({ slug: id }).populate('author', 'name email');
        }

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }

        // Increment views
        article.views += 1;
        await article.save();

        res.status(200).json({
            success: true,
            data: article
        });
    } catch (error) {
        console.error('Get article error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get article',
            error: error.message
        });
    }
};

/**
 * Create new article
 * @route POST /api/articles
 */
export const createArticle = async (req, res) => {
    try {
        const { title, excerpt, content, category, tags, isFeatured, isPublished } = req.body;

        // Upload cover image if provided
        let coverImage = null;
        if (req.file) {
            const result = await uploadFileToCloudinary(
                req.file.buffer,
                req.file.mimetype,
                'dudung/articles'
            );
            coverImage = {
                url: result.url,
                publicId: result.publicId
            };
        }

        const article = await Article.create({
            title,
            excerpt,
            content,
            coverImage,
            category,
            tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [],
            author: req.user._id,
            isFeatured: isFeatured === 'true' || isFeatured === true,
            isPublished: isPublished === 'true' || isPublished === true,
            publishedAt: (isPublished === 'true' || isPublished === true) ? new Date() : null
        });

        const populatedArticle = await Article.findById(article._id).populate('author', 'name email');

        res.status(201).json({
            success: true,
            message: 'Article created successfully',
            data: populatedArticle
        });
    } catch (error) {
        console.error('Create article error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create article',
            error: error.message
        });
    }
};

/**
 * Update article
 * @route PUT /api/articles/:id
 */
export const updateArticle = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, excerpt, content, category, tags, isFeatured, isPublished } = req.body;

        const article = await Article.findById(id);

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }

        // Upload new cover image if provided
        if (req.file) {
            // Delete old image if exists
            if (article.coverImage?.publicId) {
                await deleteFileFromCloudinary(article.coverImage.publicId);
            }

            const result = await uploadFileToCloudinary(
                req.file.buffer,
                req.file.mimetype,
                'dudung/articles'
            );
            article.coverImage = {
                url: result.url,
                publicId: result.publicId
            };
        }

        // Update fields
        if (title) article.title = title;
        if (excerpt) article.excerpt = excerpt;
        if (content) article.content = content;
        if (category) article.category = category;
        if (tags) article.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
        if (isFeatured !== undefined) article.isFeatured = isFeatured === 'true' || isFeatured === true;
        if (isPublished !== undefined) {
            article.isPublished = isPublished === 'true' || isPublished === true;
            if (article.isPublished && !article.publishedAt) {
                article.publishedAt = new Date();
            }
        }

        await article.save();

        const updatedArticle = await Article.findById(article._id).populate('author', 'name email');

        res.status(200).json({
            success: true,
            message: 'Article updated successfully',
            data: updatedArticle
        });
    } catch (error) {
        console.error('Update article error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update article',
            error: error.message
        });
    }
};

/**
 * Delete article
 * @route DELETE /api/articles/:id
 */
export const deleteArticle = async (req, res) => {
    try {
        const { id } = req.params;

        const article = await Article.findById(id);

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }

        // Delete cover image from cloudinary
        if (article.coverImage?.publicId) {
            await deleteFileFromCloudinary(article.coverImage.publicId);
        }

        await article.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Article deleted successfully'
        });
    } catch (error) {
        console.error('Delete article error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete article',
            error: error.message
        });
    }
};

/**
 * Toggle article like
 * @route POST /api/articles/:id/like
 */
export const toggleLike = async (req, res) => {
    try {
        const { id } = req.params;

        const article = await Article.findById(id);

        if (!article) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }

        // Simple increment for now (can be enhanced with user tracking)
        article.likes += 1;
        await article.save();

        res.status(200).json({
            success: true,
            data: { likes: article.likes }
        });
    } catch (error) {
        console.error('Toggle like error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to toggle like',
            error: error.message
        });
    }
};
