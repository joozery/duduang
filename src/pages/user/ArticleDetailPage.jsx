import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
    ArrowLeft,
    Calendar,
    Clock,
    User,
    Tag,
    Share2,
    Facebook,
    Twitter,
    Link as LinkIcon,
    Eye,
    Heart,
    MessageCircle,
    ChevronRight,
    TrendingUp,
    BadgeCheck
} from 'lucide-react';
import api from '../../services/axios';
import Swal from 'sweetalert2';

export const ArticleDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [article, setArticle] = useState(null);
    const [relatedArticles, setRelatedArticles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLiked, setIsLiked] = useState(false);

    // Fetch article data
    useEffect(() => {
        const fetchArticle = async () => {
            try {
                setIsLoading(true);
                const response = await api.get(`/articles/${id}`);
                const data = response.data.data;

                // Format article data
                const formattedArticle = {
                    ...data,
                    coverImage: data.coverImage?.url || null,
                    author: {
                        name: data.author?.name || 'Admin',
                        bio: 'ผู้เชี่ยวชาญด้านโหราศาสตร์', // Placeholder bio if not in DB
                        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin' // Placeholder avatar
                    },
                    publishedAt: new Date(data.publishedAt).toISOString(),
                    comments: 0 // Placeholder comments count
                };

                setArticle(formattedArticle);

                // Fetch related articles (same category, excluding current)
                const relatedResponse = await api.get('/articles', {
                    params: {
                        category: data.category,
                        limit: 3
                    }
                });

                const related = relatedResponse.data.data
                    .filter(a => a._id !== id)
                    .slice(0, 3)
                    .map(a => ({
                        id: a._id,
                        title: a.title,
                        image: a.coverImage?.url || null,
                        category: a.category,
                        date: new Date(a.publishedAt).toLocaleDateString('th-TH', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })
                    }));

                setRelatedArticles(related);

            } catch (error) {
                console.error('Error fetching article:', error);
                // Optionally show error or redirect
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchArticle();
        }
    }, [id]);

    const handleShare = (platform) => {
        const url = window.location.href;
        const title = article?.title;

        switch (platform) {
            case 'facebook':
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
                break;
            case 'twitter':
                window.open(`https://twitter.com/intent/tweet?url=${url}&text=${title}`, '_blank');
                break;
            case 'copy':
                navigator.clipboard.writeText(url);
                Swal.fire({
                    icon: 'success',
                    title: 'คัดลอกลิงก์แล้ว',
                    timer: 1500,
                    showConfirmButton: false
                });
                break;
        }
    };

    const handleLike = async () => {
        try {
            await api.post(`/articles/${id}/like`);
            setIsLiked(!isLiked);
            setArticle(prev => ({
                ...prev,
                likes: isLiked ? prev.likes - 1 : prev.likes + 1
            }));
        } catch (error) {
            console.error('Error liking article:', error);
            // Optionally revert UI state on error
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">กำลังโหลด...</p>
                </div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-600 mb-4">ไม่พบบทความ</p>
                    <button
                        onClick={() => navigate('/articles')}
                        className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                    >
                        กลับไปหน้าบทความ
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            {/* SEO Meta Tags */}
            <Helmet>
                <title>{article.title} | Dudung - ดูดวงออนไลน์</title>
                <meta name="description" content={article.excerpt} />
                <meta name="keywords" content={article.tags.join(', ')} />

                {/* Open Graph / Facebook */}
                <meta property="og:type" content="article" />
                <meta property="og:title" content={article.title} />
                <meta property="og:description" content={article.excerpt} />
                <meta property="og:image" content={article.coverImage} />
                <meta property="og:url" content={window.location.href} />
                <meta property="article:published_time" content={article.publishedAt} />
                <meta property="article:author" content={article.author.name} />
                <meta property="article:section" content={article.category} />
                {article.tags.map(tag => (
                    <meta key={tag} property="article:tag" content={tag} />
                ))}

                {/* Twitter */}
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={article.title} />
                <meta name="twitter:description" content={article.excerpt} />
                <meta name="twitter:image" content={article.coverImage} />

                {/* Structured Data */}
                <script type="application/ld+json">
                    {JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "Article",
                        "headline": article.title,
                        "image": article.coverImage,
                        "author": {
                            "@type": "Person",
                            "name": article.author.name
                        },
                        "publisher": {
                            "@type": "Organization",
                            "name": "Dudung",
                            "logo": {
                                "@type": "ImageObject",
                                "url": "https://dudung.com/logo.png"
                            }
                        },
                        "datePublished": article.publishedAt,
                        "description": article.excerpt
                    })}
                </script>
            </Helmet>

            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
                {/* Hero Section */}
                <div className="relative min-h-[300px] md:min-h-[400px] bg-gradient-to-r from-purple-900 to-pink-900 overflow-hidden flex flex-col justify-end">
                    <img
                        src={article.coverImage}
                        alt={article.title}
                        className="absolute inset-0 w-full h-full object-cover opacity-30"
                    />
                    <div className="absolute inset-0 bg-black/40"></div>

                    <div className="relative max-w-6xl mx-auto px-4 w-full pt-16 pb-8 md:pb-12">
                        <button
                            onClick={() => navigate('/articles')}
                            className="flex items-center gap-2 text-white/90 hover:text-white transition-colors mb-4 md:mb-6 w-fit"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span className="font-medium text-sm md:text-base">กลับไปหน้าบทความ</span>
                        </button>

                        <span className="inline-block px-3 py-1 md:px-4 md:py-1.5 bg-purple-600 text-white rounded-full text-xs md:text-sm font-semibold mb-3 md:mb-4 w-fit">
                            {article.category}
                        </span>

                        <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold text-white mb-3 md:mb-4 leading-snug md:leading-tight">
                            {article.title}
                        </h1>

                        <div className="flex flex-wrap items-center gap-3 md:gap-4 text-white/90 text-xs md:text-sm">
                            <div className="flex items-center gap-1.5 md:gap-2">
                                <Calendar className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                <span>{new Date(article.publishedAt).toLocaleDateString('th-TH', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}</span>
                            </div>
                            <div className="flex items-center gap-1.5 md:gap-2">
                                <Clock className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                <span>อ่าน {article.readTime} นาที</span>
                            </div>
                            <div className="flex items-center gap-1.5 md:gap-2">
                                <Eye className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                <span>{article.views.toLocaleString()} ครั้ง</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto px-4 py-8">
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2">
                            {/* Author Info */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                                        {article.author.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-gray-900">{article.author.name}</h3>
                                            <BadgeCheck className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <p className="text-sm text-gray-600">{article.author.bio}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Article Content */}
                            <article className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-8 mb-6 prose prose-base md:prose-lg max-w-none break-words overflow-hidden w-full [&>p]:max-w-full [&>img]:max-w-full [&>img]:h-auto">
                                <div dangerouslySetInnerHTML={{ __html: article.content }} className="w-full max-w-full overflow-hidden" />
                            </article>


                            {/* Tags */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <Tag className="w-5 h-5 text-purple-600" />
                                    <h3 className="font-bold text-gray-900">แท็ก</h3>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {article.tags.map((tag, index) => (
                                        <span
                                            key={index}
                                            className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold hover:bg-purple-200 cursor-pointer transition-colors"
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Engagement */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={handleLike}
                                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${isLiked
                                                ? 'bg-red-100 text-red-600'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                }`}
                                        >
                                            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                                            <span className="font-semibold">{article.likes.toLocaleString()}</span>
                                        </button>
                                        <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
                                            <MessageCircle className="w-5 h-5 text-gray-600" />
                                            <span className="font-semibold text-gray-900">{article.comments}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleShare('facebook')}
                                            className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 transition-colors"
                                        >
                                            <Facebook className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleShare('twitter')}
                                            className="w-10 h-10 bg-sky-500 text-white rounded-lg flex items-center justify-center hover:bg-sky-600 transition-colors"
                                        >
                                            <Twitter className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleShare('copy')}
                                            className="w-10 h-10 bg-gray-600 text-white rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors"
                                        >
                                            <LinkIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <div className="lg:col-span-1">
                            <div className="sticky top-4 space-y-6">
                                {/* Share Widget */}
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Share2 className="w-5 h-5 text-purple-600" />
                                        <h3 className="font-bold text-gray-900">แชร์บทความ</h3>
                                    </div>
                                    <div className="space-y-2">
                                        <button
                                            onClick={() => handleShare('facebook')}
                                            className="w-full flex items-center gap-3 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                        >
                                            <Facebook className="w-5 h-5" />
                                            <span className="font-semibold">Facebook</span>
                                        </button>
                                        <button
                                            onClick={() => handleShare('twitter')}
                                            className="w-full flex items-center gap-3 px-4 py-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
                                        >
                                            <Twitter className="w-5 h-5" />
                                            <span className="font-semibold">Twitter</span>
                                        </button>
                                        <button
                                            onClick={() => handleShare('copy')}
                                            className="w-full flex items-center gap-3 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                                        >
                                            <LinkIcon className="w-5 h-5" />
                                            <span className="font-semibold">คัดลอกลิงก์</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Related Articles */}
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                    <div className="flex items-center gap-2 mb-4">
                                        <TrendingUp className="w-5 h-5 text-purple-600" />
                                        <h3 className="font-bold text-gray-900">บทความที่เกี่ยวข้อง</h3>
                                    </div>
                                    <div className="space-y-4">
                                        {relatedArticles.map((related) => (
                                            <div
                                                key={related.id}
                                                onClick={() => navigate(`/article/${related.id}`)}
                                                className="group cursor-pointer"
                                            >
                                                <div className="relative h-32 rounded-lg overflow-hidden mb-2">
                                                    <img
                                                        src={related.image}
                                                        alt={related.title}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                                    <span className="absolute top-2 left-2 px-2 py-1 bg-purple-600 text-white rounded text-xs font-semibold">
                                                        {related.category}
                                                    </span>
                                                </div>
                                                <h4 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors line-clamp-2 mb-1">
                                                    {related.title}
                                                </h4>
                                                <p className="text-xs text-gray-500">{related.date}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};
