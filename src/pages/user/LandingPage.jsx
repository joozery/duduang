import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { Rating } from '../../components/ui/Rating';
import { Badge } from '../../components/ui/Badge';
import { api } from '../../services/api'; // Mock API for categories/advisors
import axiosApi from '../../services/axios'; // Real API for articles
import { getCategoryIcon } from '../../utils/categoryIcons';
import { mockAdvisors } from '../../data/mockAdvisors';
import heroImage from '../../assets/hero.jpg';
import article1 from '../../assets/article1.png'; // Default images
import article2 from '../../assets/article2.png';
import article3 from '../../assets/article3.png';
import article4 from '../../assets/article4.png';
import article5 from '../../assets/article5.png';
import article6 from '../../assets/article6.png';
import {
    Sparkles,
    Star,
    Clock,
    Shield,
    MessageCircle,
    ChevronRight,
    Calendar,
    Users,
    Search,
    Filter,
    TrendingUp,
    Phone,
    Video,
} from 'lucide-react';

export const LandingPage = () => {
    const [categories, setCategories] = useState([]);
    const [featuredAdvisors, setFeaturedAdvisors] = useState(mockAdvisors.slice(0, 5));
    const [latestArticles, setLatestArticles] = useState([]);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const navigate = useNavigate();

    // Banner slides data
    const bannerSlides = [
        {
            id: 1,
            title: 'ค้นพบคำตอบของชีวิตคุณ',
            subtitle: 'ปรึกษาหมอดูมืออาชีพผ่านระบบวิดีโอคอลออนไลน์',
            bgImage: heroImage,
        },
        {
            id: 2,
            title: 'หมอดูชั้นนำ พร้อมให้คำปรึกษา',
            subtitle: 'ทีมผู้เชี่ยวชาญที่ผ่านการคัดสรรมาอย่างดี',
            bgImage: heroImage,
        },
        {
            id: 3,
            title: 'ปลอดภัย เชื่อถือได้ ตลอด 24 ชั่วโมง',
            subtitle: 'ระบบการจองและชำระเงินที่ปลอดภัย',
            bgImage: heroImage,
        }
    ];

    useEffect(() => {
        const loadData = async () => {
            const cats = await api.getCategories();
            setCategories(cats);

            // Fetch latest articles
            try {
                const res = await axiosApi.get('/articles', { params: { limit: 6, published: true } });
                if (res.data.data && res.data.data.length > 0) {
                    setLatestArticles(res.data.data);
                } else {
                    // Fallback to static data if no API data
                    setLatestArticles([]);
                }
            } catch (err) {
                console.error("Failed to fetch articles", err);
            }
        };
        loadData();
    }, []);

    // Auto-play slider
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const handleSearch = () => {
        const params = new URLSearchParams();
        if (searchQuery) params.append('search', searchQuery);
        if (selectedCategory !== 'all') params.append('category', selectedCategory);
        navigate(`/advisors?${params.toString()}`);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            {/* Hero Banner with Search */}
            <section className="relative overflow-hidden">
                {/* Animated Background Slide */}
                <div className="relative h-[500px]">
                    {bannerSlides.map((slide, index) => (
                        <div
                            key={slide.id}
                            className={`absolute inset-0 ${index === currentSlide ? 'opacity-100' : 'opacity-0'
                                }`}
                        >
                            {/* Background Image */}
                            <div
                                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                                style={{ backgroundImage: `url(${slide.bgImage})` }}
                            >
                                {/* Dark Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/80 via-purple-800/70 to-purple-900/80" />

                                {/* Pattern Overlay */}
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%),radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.08),transparent_50%)]" />

                                {/* Animated Decorative Elements */}
                                <div className="absolute inset-0 overflow-hidden">
                                    <Sparkles className="absolute top-20 left-20 w-8 h-8 text-white/20" />
                                    <Star className="absolute top-40 right-32 w-6 h-6 text-white/15" />
                                    <Sparkles className="absolute bottom-32 left-1/3 w-10 h-10 text-white/20" />
                                    <Star className="absolute top-1/3 right-1/4 w-8 h-8 text-white/15" />
                                    <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
                                    <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl" />
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Content Overlay */}
                    <div className="relative h-full flex items-center">
                        <div className="container mx-auto px-6">
                            <div className="max-w-4xl mx-auto text-center">
                                <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 leading-tight">
                                    {bannerSlides[currentSlide].title}
                                </h1>
                                <p className="text-base md:text-lg text-white/90 mb-8 leading-relaxed">
                                    {bannerSlides[currentSlide].subtitle}
                                </p>

                                {/* Search Box */}
                                <div className="max-w-4xl mx-auto">
                                    <div className="bg-white rounded-2xl shadow-2xl p-4 md:p-5">
                                        {/* Search Input */}
                                        <div className="flex flex-col md:flex-row gap-3 mb-3">
                                            <div className="flex-1 relative">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <input
                                                    type="text"
                                                    placeholder="ค้นหาหมอดู, ดูดวง, ทำนายฝัน..."
                                                    value={searchQuery}
                                                    onChange={(e) => setSearchQuery(e.target.value)}
                                                    onKeyPress={handleKeyPress}
                                                    className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none text-sm transition-all"
                                                />
                                            </div>
                                            <Button
                                                size="md"
                                                onClick={handleSearch}
                                                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-xl shadow-lg text-sm"
                                            >
                                                <Search className="w-4 h-4 mr-2" />
                                                ค้นหา
                                            </Button>
                                        </div>

                                        {/* Category Filter Pills */}
                                        <div className="flex flex-wrap gap-1.5 items-center">
                                            <Filter className="w-3.5 h-3.5 text-gray-500" />
                                            <button
                                                onClick={() => setSelectedCategory('all')}
                                                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${selectedCategory === 'all'
                                                    ? 'bg-purple-600 text-white shadow-md'
                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                    }`}
                                            >
                                                ทั้งหมด
                                            </button>
                                            {categories.slice(0, 5).map((category) => (
                                                <button
                                                    key={category.id}
                                                    onClick={() => setSelectedCategory(category.id)}
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${selectedCategory === category.id
                                                        ? 'bg-purple-600 text-white shadow-md'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    {category.nameTh}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Stats */}
                                <div className="flex flex-wrap justify-center gap-4 md:gap-6 mt-8">
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                            <Users className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="text-left">
                                            <div className="text-xl font-extrabold text-white">1,250+</div>
                                            <div className="text-xs text-white/80">ผู้ใช้งาน</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                            <Star className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="text-left">
                                            <div className="text-xl font-extrabold text-white">48+</div>
                                            <div className="text-xs text-white/80">หมอดูมืออาชีพ</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                            <MessageCircle className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="text-left">
                                            <div className="text-xl font-extrabold text-white">3,420+</div>
                                            <div className="text-xs text-white/80">การให้คำปรึกษา</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Dots Navigation */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                    {bannerSlides.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentSlide(index)}
                            className={`transition-all ${index === currentSlide
                                ? 'w-8 h-2 bg-white rounded-full'
                                : 'w-2 h-2 bg-white/50 rounded-full hover:bg-white/70'
                                }`}
                        />
                    ))}
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-16 bg-white">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-10">
                        <h2 className="text-2xl font-bold mb-2 text-gray-900">หมวดหมู่บริการดูดวง</h2>
                        <p className="text-sm text-gray-500">เลือกประเภทการดูดวงที่เหมาะกับคุณ</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 max-w-5xl mx-auto">
                        {categories.map(category => (
                            <div
                                key={category.id}
                                onClick={() => navigate(`/advisors?category=${category.id}`)}
                                className="group bg-white border border-gray-200 rounded-2xl p-6 hover:border-purple-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                            >
                                <div className="w-14 h-14 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform duration-300">
                                    {getCategoryIcon(category.icon, 'w-6 h-6')}
                                </div>
                                <h3 className="text-base font-bold mb-1 text-gray-900 text-center">{category.nameTh}</h3>
                                <p className="text-xs text-gray-500 text-center">{category.nameEn}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Advisors */}
            <section className="py-12 md:py-24 bg-purple-50/50">
                <div className="container mx-auto px-4 md:px-6">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-3 py-1.5 rounded-full mb-3">
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span className="text-xs font-semibold">ยอดนิยม</span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-extrabold mb-3">หมอดูแนะนำ</h2>
                        <p className="text-base text-gray-600">พบกับหมอดูและที่ปรึกษาชั้นนำของเรา</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 md:gap-6 max-w-md sm:max-w-none mx-auto">
                        {featuredAdvisors.map((advisor, index) => (
                            <div
                                key={advisor.id}
                                className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100"
                                onClick={() => navigate(`/advisor/${advisor.id}`)}
                            >
                                {/* Image Section with Gradient Overlay */}
                                <div className="relative overflow-hidden">
                                    <img
                                        src={advisor.avatar}
                                        alt={advisor.name}
                                        className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-300"
                                    />

                                    {/* Gradient Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>

                                    {/* Online Status Indicator */}
                                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                                        <div className="w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
                                        <span className="text-xs font-semibold text-white bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-full">
                                            ออนไลน์
                                        </span>
                                    </div>

                                    {/* HOT Badge */}
                                    {index === 0 && (
                                        <div className="absolute top-3 left-3">
                                            <div className="bg-gradient-to-r from-red-600 to-red-500 text-white px-3 py-1 rounded-lg text-xs font-bold shadow-lg flex items-center gap-1">
                                                <span>🔥</span>
                                                <span>HOT</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Content Section */}
                                <div className="p-4">
                                    {/* Name with Verification Badge */}
                                    <div className="flex items-start justify-between mb-2">
                                        <h3 className="text-lg font-bold text-gray-900 flex-1 line-clamp-1">
                                            {advisor.name}
                                        </h3>
                                        <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                                            <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    </div>

                                    {/* Specialties */}
                                    <p className="text-xs text-gray-500 mb-2 line-clamp-1 leading-relaxed">
                                        {advisor.bio}
                                    </p>

                                    {/* Contact Methods */}
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="flex items-center gap-1 text-green-600">
                                            <MessageCircle className="w-4 h-4" />
                                        </div>
                                        <div className="flex items-center gap-1 text-blue-600">
                                            <Phone className="w-4 h-4" />
                                        </div>
                                        <div className="flex items-center gap-1 text-purple-600">
                                            <Video className="w-4 h-4" />
                                        </div>
                                    </div>

                                    {/* Rating Section */}
                                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
                                        <div className="flex items-center gap-0.5">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className={`w-4 h-4 ${i < Math.floor(advisor.rating)
                                                        ? 'fill-yellow-400 text-yellow-400'
                                                        : 'fill-gray-200 text-gray-200'
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                        <span className="text-sm font-semibold text-gray-900">{advisor.rating}</span>
                                        <span className="text-xs text-gray-400">({advisor.reviews || 88})</span>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="grid grid-cols-2 gap-2">
                                        {/* Profile Button */}
                                        <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl flex items-center justify-center gap-1.5 transition-all duration-300 font-semibold text-sm">
                                            โปรไฟล์
                                        </button>

                                        {/* Price Button */}
                                        <button className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white py-3 rounded-xl flex items-center justify-center gap-1.5 transition-all duration-300 shadow-md hover:shadow-lg group-hover:scale-[1.02]">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <span className="text-sm font-bold">
                                                {advisor.pricePerHour}-{advisor.pricePerHour + 100}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="text-center mt-12">
                        <Button variant="outline" onClick={() => navigate('/advisors')}>
                            ดูหมอดูทั้งหมด
                            <ChevronRight className="w-5 h-5" />
                        </Button>
                    </div>
                </div>
            </section>

            {/* Articles Section */}
            <section className="py-12 md:py-16 bg-gradient-to-b from-purple-50 to-white">
                <div className="container mx-auto px-4 md:px-6">
                    <div className="text-center mb-10">
                        <h2 className="text-2xl font-bold mb-2 text-gray-900">บทความความรู้</h2>
                        <p className="text-sm text-gray-500">เรียนรู้เกี่ยวกับโหราศาสตร์และการดูดวง</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-4 max-w-md sm:max-w-7xl mx-auto">
                        {(() => {
                            const defaultArticles = [
                                { id: 'static_1', title: 'ดวงดาวกับชีวิต: เข้าใจโหราศาสตร์ไทย', image: article1, date: '21 ธันวาคม 2567' },
                                { id: 'static_2', title: 'ไพ่ยิปซี: ศาสตร์แห่งการทำนาย', image: article2, date: '20 ธันวาคม 2567' },
                                { id: 'static_3', title: 'เลขศาสตร์: ความลับของตัวเลข', image: article3, date: '19 ธันวาคม 2567' },
                                { id: 'static_4', title: 'ดูดวงความรัก: เส้นทางสู่ความสุข', image: article4, date: '18 ธันวาคม 2567' },
                                { id: 'static_5', title: 'ฮวงจุ้ย: จัดบ้านเสริมดวง', image: article5, date: '17 ธันวาคม 2567' },
                                { id: 'static_6', title: 'ดูลายมือ: อ่านชะตาชีวิต', image: article6, date: '16 ธันวาคม 2567' },
                            ];

                            const sourceArticles = latestArticles.length > 0 ? latestArticles : defaultArticles;
                            const articlesToShow = sourceArticles.slice(0, 6).map((a) => {
                                const isApi = !!a._id;
                                return {
                                    id: isApi ? a._id : a.id,
                                    title: a.title,
                                    image: isApi ? (a.coverImage?.url || article1) : a.image,
                                    date: isApi ? new Date(a.publishedAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' }) : a.date
                                };
                            });

                            return articlesToShow.map((article, index) => {
                                // Layout logic
                                const isLarge = index === 0 || index === 3;
                                const gridClass = isLarge ? 'md:col-span-1 lg:row-span-2' : '';
                                const heightClass = isLarge ? 'min-h-[200px] md:min-h-[320px]' : 'h-[150px] md:h-[200px]';
                                const titleSize = isLarge ? 'text-sm md:text-xl' : 'text-sm md:text-base';

                                // Color hover effect logic based on index (cyclic)
                                const hoverColors = ['text-purple-200', 'text-pink-200', 'text-amber-200', 'text-indigo-200', 'text-emerald-200', 'text-teal-200'];
                                const hoverColorClass = `group-hover:${hoverColors[index % hoverColors.length]}`;

                                return (
                                    <div
                                        key={article.id}
                                        className={`${gridClass} group cursor-pointer`}
                                        onClick={() => navigate(article.id.toString().startsWith('static_') ? `/articles` : `/article/${article.id}`)}
                                    >
                                        <div
                                            className={`relative h-full ${heightClass} rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300`}
                                            style={{
                                                backgroundImage: `url(${article.image})`,
                                                backgroundSize: 'cover',
                                                backgroundPosition: 'center'
                                            }}
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                                            <div className="absolute inset-0 p-3 md:p-6 flex flex-col justify-end text-white">
                                                <h3 className={`${titleSize} font-bold mb-1 md:mb-2 ${hoverColorClass} transition-colors drop-shadow-lg`}>
                                                    {article.title}
                                                </h3>
                                                <p className="text-xs md:text-sm text-white/90 drop-shadow-md">{article.date}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            });
                        })()}
                    </div>
                </div>
                {/* View All Button */}
                <div className="text-center mt-10">
                    <button className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 mx-auto">
                        ดูบทความทั้งหมด
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </section>

            {/* CTA Section - Advisor Recruitment */}
            <section className="py-20 bg-gradient-to-br from-purple-100 to-purple-50">
                <div className="container mx-auto px-6">
                    <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 text-center max-w-3xl mx-auto">
                        <h2 className="text-2xl md:text-3xl font-bold mb-4 text-gray-900">
                            เปลี่ยนศาสตร์ที่คุณถนัด ให้เป็นรายได้
                        </h2>
                        <p className="text-base text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
                            มาร่วมเป็นทีมนักพยากรณ์กับเรา เพื่อเพิ่มช่องทางสร้างรายได้ให้กับคุณ<br />
                            พร้อมระบบรองรับลูกค้าอย่างมืออาชีพ
                        </p>
                        <button
                            onClick={() => navigate('/become-advisor')}
                            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
                        >
                            สมัครฟรี ตอนนี้!
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
};
