import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'กรุณากรอกชื่อบทความ'],
        trim: true
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true,
        trim: true
    },
    excerpt: {
        type: String,
        required: [true, 'กรุณากรอกคำอธิบายสั้น'],
        maxlength: [200, 'คำอธิบายสั้นต้องไม่เกิน 200 ตัวอักษร']
    },
    content: {
        type: String,
        required: [true, 'กรุณากรอกเนื้อหาบทความ']
    },
    coverImage: {
        url: String,
        publicId: String
    },
    category: {
        type: String,
        required: [true, 'กรุณาเลือกหมวดหมู่'],
        enum: ['โหราศาสตร์', 'ไพ่ทาโรต์', 'เลขศาสตร์', 'ฮวงจุ้ย', 'ดูลายมือ', 'อื่นๆ']
    },
    tags: [{
        type: String,
        trim: true
    }],
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    readTime: {
        type: Number,
        default: 5
    },
    views: {
        type: Number,
        default: 0
    },
    likes: {
        type: Number,
        default: 0
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    isPublished: {
        type: Boolean,
        default: false
    },
    publishedAt: {
        type: Date
    }
}, {
    timestamps: true
});

// Auto-generate slug from title
articleSchema.pre('save', function (next) {
    if (this.isModified('title') && !this.slug) {
        let slug = this.title
            .toLowerCase()
            .replace(/[^\w\u0E00-\u0E7F ]+/g, '') // Allow Thai characters
            .replace(/ +/g, '-');

        if (!slug || slug.length === 0) {
            slug = `article-${Date.now()}`;
        }

        this.slug = slug;
    }
    next();
});

// Auto-calculate read time based on content length
articleSchema.pre('save', function (next) {
    if (this.isModified('content')) {
        const wordsPerMinute = 200;
        const wordCount = this.content.split(/\s+/).length;
        this.readTime = Math.ceil(wordCount / wordsPerMinute);
    }
    next();
});

const Article = mongoose.model('Article', articleSchema);

export default Article;
