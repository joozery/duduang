import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    Filter,
    Calendar,
    Clock,
    Eye,
    TrendingUp,
    Sparkles,
    ChevronRight
} from 'lucide-react';
import api from '../../services/axios';
import article1 from '../../assets/article1.png';
import article2 from '../../assets/article2.png';
import article3 from '../../assets/article3.png';
import article4 from '../../assets/article4.png';
import article5 from '../../assets/article5.png';
import article6 from '../../assets/article6.png';

export const ArticlesPage = () => {
    const navigate = useNavigate();
    const [articles, setArticles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const categories = [
        { id: 'all', name: 'ทั้งหมด' },
        { id: 'astrology', name: 'โหราศาสตร์' },
        { id: 'tarot', name: 'ไพ่ทาโรต์' },
        { id: 'numerology', name: 'เลขศาสตร์' },
        { id: 'feng-shui', name: 'ฮวงจุ้ย' },
        { id: 'palmistry', name: 'ดูลายมือ' }
    ];

    // Fetch data from API
    useEffect(() => {
        const fetchArticles = async () => {
            try {
                setIsLoading(true);
                const response = await api.get('/articles', {
                    params: {
                        published: true,
                        limit: 100
                    }
                });

                if (response.data.data && response.data.data.length > 0) {
                    // Transform data for display
                    const transformedArticles = response.data.data.map(article => ({
                        id: article._id,
                        title: article.title,
                        excerpt: article.excerpt,
                        coverImage: article.coverImage?.url || null,
                        category: article.category,
                        categoryId: categories.find(c => c.name === article.category)?.id || 'other',
                        author: article.author?.name || 'Admin',
                        publishedAt: article.publishedAt,
                        readTime: article.readTime || 5,
                        views: article.views || 0,
                        isFeatured: article.isFeatured
                    }));
                    setArticles(transformedArticles);
                } else {
                    throw new Error('No data');
                }
            } catch (error) {
                console.error('Error fetching articles or no data:', error);

                // Fallback static data
                const defaultArticles = [
                    { id: 'static_1', title: 'ดวงดาวกับชีวิต: เข้าใจโหราศาสตร์ไทย', excerpt: 'เรียนรู้พื้นฐานของโหราศาสตร์ไทยและอิทธิพลของดวงดาวที่มีต่อชะตาชีวิตของคุณ...', coverImage: article1, category: 'โหราศาสตร์', categoryId: 'astrology', publishedAt: new Date().toISOString(), readTime: 5, views: 1250, isFeatured: true },
                    { id: 'static_2', title: 'ไพ่ยิปซี: ศาสตร์แห่งการทำนาย', excerpt: 'เปิดประตูสู่โลกแห่งไพ่ยิปซี เรียนรู้ความหมายของไพ่แต่ละใบและวิธีการทำนายเบื้องต้น', coverImage: article2, category: 'ไพ่ทาโรต์', categoryId: 'tarot', publishedAt: new Date().toISOString(), readTime: 7, views: 980, isFeatured: true },
                    { id: 'static_3', title: 'เลขศาสตร์: ความลับของตัวเลข', excerpt: 'ตัวเลขรอบตัวเรามีความหมายมากกว่าที่คิด ค้นพบความลับและพลังของตัวเลขที่มีผลต่อชีวิต', coverImage: article3, category: 'เลขศาสตร์', categoryId: 'numerology', publishedAt: new Date().toISOString(), readTime: 4, views: 850, isFeatured: false },
                    { id: 'static_4', title: 'ดูดวงความรัก: เส้นทางสู่ความสุข', excerpt: 'เคล็ดลับการเสริมดวงความรัก และวิธีดูดวงเนื้อคู่ด้วยตัวเองแบบง่ายๆ', coverImage: article4, category: 'ความรัก', categoryId: 'love', publishedAt: new Date().toISOString(), readTime: 6, views: 2100, isFeatured: false },
                    { id: 'static_5', title: 'ฮวงจุ้ย: จัดบ้านเสริมดวง', excerpt: 'เทคนิคการจัดบ้านตามหลักฮวงจุ้ยเพื่อเรียกทรัพย์และเสริมสิริมงคลให้กับสมาชิกในบ้าน', coverImage: article5, category: 'ฮวงจุ้ย', categoryId: 'feng-shui', publishedAt: new Date().toISOString(), readTime: 8, views: 1560, isFeatured: false },
                    { id: 'static_6', title: 'ดูลายมือ: อ่านชะตาชีวิต', excerpt: 'เรียนรู้วิธีการดูเส้นลายมือหลักๆ ทั้ง 4 เส้น และความหมายที่ซ่อนอยู่บนฝ่ามือของคุณ', coverImage: article6, category: 'ดูลายมือ', categoryId: 'palmistry', publishedAt: new Date().toISOString(), readTime: 5, views: 1120, isFeatured: false },
                ];
                setArticles(defaultArticles);
            } finally {
                setIsLoading(false);
            }
        };

        fetchArticles();
    }, []);

    const filteredArticles = articles.filter(article => {
        const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            article.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || article.categoryId === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const featuredArticles = filteredArticles.filter(a => a.isFeatured);
    const regularArticles = filteredArticles.filter(a => !a.isFeatured);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-900 via-purple-800 to-pink-800 text-white py-16">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
                            <Sparkles className="w-8 h-8" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold mb-4">บทความความรู้</h1>
                        <p className="text-xl text-purple-100">เรียนรู้เกี่ยวกับโหราศาสตร์และการทำนายดวงชะตา</p>
                    </div>

                    {/* Search & Filter */}
                    <div className="max-w-2xl mx-auto">
                        <div className="relative mb-4">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="ค้นหาบทความ..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                        </div>

                        {/* Categories */}
                        <div className="flex flex-wrap gap-2 justify-center">
                            {categories.map((category) => (
                                <button
                                    key={category.id}
                                    onClick={() => setSelectedCategory(category.id)}
                                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${selectedCategory === category.id
                                        ? 'bg-white text-purple-900'
                                        : 'bg-white/20 text-white hover:bg-white/30'
                                        }`}
                                >
                                    {category.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-6xl mx-auto px-4 py-12">
                {isLoading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-white rounded-xl overflow-hidden shadow-sm animate-pulse">
                                <div className="h-48 bg-gray-200" />
                                <div className="p-6">
                                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
                                    <div className="h-3 bg-gray-200 rounded w-full mb-2" />
                                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        {/* Featured Articles */}
                        {featuredArticles.length > 0 && (
                            <div className="mb-12">
                                <div className="flex items-center gap-2 mb-6">
                                    <TrendingUp className="w-6 h-6 text-purple-600" />
                                    <h2 className="text-2xl font-bold text-gray-900">บทความแนะนำ</h2>
                                </div>
                                <div className="grid md:grid-cols-2 gap-6">
                                    {featuredArticles.map((article) => (
                                        <div
                                            key={article.id}
                                            onClick={() => navigate(`/article/${article.id}`)}
                                            className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                                        >
                                            <div className="relative h-64 overflow-hidden">
                                                <img
                                                    src={article.coverImage}
                                                    alt={article.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                                <div className="absolute top-4 left-4">
                                                    <span className="px-3 py-1 bg-purple-600 text-white rounded-full text-sm font-semibold">
                                                        {article.category}
                                                    </span>
                                                </div>
                                                <div className="absolute bottom-4 left-4 right-4">
                                                    <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">
                                                        {article.title}
                                                    </h3>
                                                </div>
                                            </div>
                                            <div className="p-6">
                                                <p className="text-gray-600 mb-4 line-clamp-2">{article.excerpt}</p>
                                                <div className="flex items-center justify-between text-sm text-gray-500">
                                                    <div className="flex items-center gap-4">
                                                        <div className="flex items-center gap-1">
                                                            <Calendar className="w-4 h-4" />
                                                            <span>{new Date(article.publishedAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Clock className="w-4 h-4" />
                                                            <span>{article.readTime} นาที</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Eye className="w-4 h-4" />
                                                            <span>{article.views.toLocaleString()}</span>
                                                        </div>
                                                    </div>
                                                    <ChevronRight className="w-5 h-5 text-purple-600 group-hover:translate-x-1 transition-transform" />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Regular Articles */}
                        {regularArticles.length > 0 && (
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">บทความทั้งหมด</h2>
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {regularArticles.map((article) => (
                                        <div
                                            key={article.id}
                                            onClick={() => navigate(`/article/${article.id}`)}
                                            className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                                        >
                                            <div className="relative h-48 overflow-hidden">
                                                <img
                                                    src={article.coverImage}
                                                    alt={article.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                                <div className="absolute top-3 left-3">
                                                    <span className="px-2 py-1 bg-purple-600 text-white rounded text-xs font-semibold">
                                                        {article.category}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="p-5">
                                                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors">
                                                    {article.title}
                                                </h3>
                                                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{article.excerpt}</p>
                                                <div className="flex items-center justify-between text-xs text-gray-500">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />
                                                            <span>{article.readTime} นาที</span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Eye className="w-3 h-3" />
                                                            <span>{article.views.toLocaleString()}</span>
                                                        </div>
                                                    </div>
                                                    <ChevronRight className="w-4 h-4 text-purple-600 group-hover:translate-x-1 transition-transform" />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* No Results */}
                        {filteredArticles.length === 0 && (
                            <div className="text-center py-12">
                                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Search className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">ไม่พบบทความ</h3>
                                <p className="text-gray-600 mb-6">ลองค้นหาด้วยคำอื่นหรือเลือกหมวดหมู่อื่น</p>
                                <button
                                    onClick={() => {
                                        setSearchQuery('');
                                        setSelectedCategory('all');
                                    }}
                                    className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                                >
                                    ล้างการค้นหา
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};
