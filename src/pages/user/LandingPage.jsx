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
    ChevronLeft,
    Calendar,
    Users,
    Search,
    Filter,
    TrendingUp,
    Phone,
    Video,
    Heart,
    GraduationCap,
    Briefcase,
    Grid3x3,
    Hash,
    Hand,
    Circle,
    Wifi,
} from 'lucide-react';

export const LandingPage = () => {
    const [categories, setCategories] = useState([]);
    const [featuredAdvisors, setFeaturedAdvisors] = useState(mockAdvisors.slice(0, 5));
    const [onlineAdvisors, setOnlineAdvisors] = useState([]);
    const [latestArticles, setLatestArticles] = useState([]);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const navigate = useNavigate();

    // Banner slides data
    const [bannerSlides, setBannerSlides] = useState([]);

    useEffect(() => {
        const fetchBanners = async () => {
            try {
                const res = await axiosApi.get('/banners');
                if (res.data.success && res.data.data.length > 0) {
                    const mappedBanners = res.data.data.map(b => ({
                        id: b._id,
                        title: b.title,
                        subtitle: b.subtitle,
                        bgImage: b.imageUrl,
                        link: b.link
                    }));
                    setBannerSlides(mappedBanners);
                }
            } catch (error) {
                console.error('Failed to fetch banners:', error);
            }
        };
        fetchBanners();
    }, []);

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

            // Fetch online advisors
            try {
                const advisorsRes = await axiosApi.get('/advisors', { params: { verified: true } });
                if (advisorsRes.data.success) {
                    const online = advisorsRes.data.data
                        .filter(advisor => advisor.isOnline === true)
                        .slice(0, 5)
                        .map(advisor => ({
                            id: advisor._id,
                            _id: advisor._id,
                            name: advisor.displayName || advisor.user?.name || 'ไม่มีชื่อ',
                            avatar: advisor.user?.avatar || advisor.coverImageUrl || (advisor._id ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${advisor._id}` : undefined),
                            bio: advisor.specialties?.join(', ') || advisor.description || 'หมอดูมืออาชีพ',
                            rating: advisor.rating || 0,
                            reviews: advisor.totalReviews || 0,
                            pricePerSession: advisor.pricePerSession || 0,
                            quickQuestionPrice: advisor.quickQuestionPrice || 0,
                            isHot: advisor.isHot || false
                        }));
                    setOnlineAdvisors(online);
                }
            } catch (err) {
                console.error("Failed to fetch online advisors", err);
                setOnlineAdvisors([]);
            }
        };
        loadData();
    }, []);

    // Auto-play slider
    useEffect(() => {
        if (bannerSlides.length === 0) return; // Don't start timer if no slides

        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [bannerSlides.length]);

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

    const categoryLabels = {
        all: { label: 'All', icon: Grid3x3, color: 'yellow' },
        love: { label: 'Love', icon: Heart, color: 'pink' },
        education: { label: 'Education', icon: GraduationCap, color: 'pink' },
        career: { label: 'Career', icon: Briefcase, color: 'blue' },
        tarot: { label: 'ไพ่ยิปซี', icon: Sparkles, color: 'purple' },
        astrology: { label: 'โหราศาสตร์', icon: Star, color: 'purple' },
        numerology: { label: 'เลขศาสตร์', icon: Hash, color: 'purple' },
        palmistry: { label: 'ดูลายมือ', icon: Hand, color: 'purple' },
        crystalball: { label: 'แก้วโบกเต้า', icon: Circle, color: 'purple' },
        general: { label: 'ทั่วไป', icon: Grid3x3, color: 'purple' },
    };

    // Filter Bar - Below Categories
    const [specialtyOptions, setSpecialtyOptions] = useState([]);

    useEffect(() => {
        const fetchSpecialties = async () => {
            try {
                const res = await axiosApi.get('/specialties');
                if (res.data.success) {
                    const sorted = res.data.data.sort((a, b) => (a.order || 0) - (b.order || 0));
                    const names = sorted.map(s => s.name);
                    setSpecialtyOptions(['ทั้งหมด', ...names]);
                }
            } catch (error) {
                console.error('Error fetching specialties:', error);
                setSpecialtyOptions(['ทั้งหมด', 'โหราศาสตร์', 'ไพ่ยิปซี']);
            }
        };
        fetchSpecialties();
    }, []);

    const handleCategorySelect = (category) => {
        setSelectedCategory(category);
        const params = new URLSearchParams();
        if (category !== 'ทั้งหมด') params.append('specialty', category);
        navigate(`/advisors?${params.toString()}`);
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            {/* Hero Banner */}
            {bannerSlides.length > 0 && (
                <section className="relative overflow-hidden">
                    {/* ... (Banner content remains unchanged, assumed to be part of the outer render) ... */}
                    {/* Animated Background Slide */}
                    <div className="relative w-full aspect-[2/1] sm:aspect-[2.2/1] md:aspect-[2.5/1] lg:h-[600px] xl:h-[650px] group">
                        <div className="absolute inset-0 overflow-hidden">
                            <div
                                className="flex h-full transition-transform duration-700 ease-out"
                                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                            >
                                {bannerSlides.map((slide, index) => (
                                    <div
                                        key={slide.id}
                                        className="w-full h-full flex-shrink-0 relative"
                                    >
                                        {/* Background Image - Set to cover but contained by aspect-square on mobile */}
                                        <div
                                            className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 group-hover:scale-105"
                                            style={{ backgroundImage: `url(${slide.bgImage})` }}
                                        />


                                        {/* Content Overlay - Now per slide */}
                                        <div className="relative h-full flex items-center z-20">
                                            <div className="container mx-auto px-4 md:px-6">
                                                <div className="max-w-4xl mx-auto text-center px-4">
                                                    <h1 className="text-xl sm:text-3xl md:text-5xl lg:text-6xl font-extrabold text-white mb-2 md:mb-6 leading-tight">
                                                        {slide.title}
                                                    </h1>
                                                    <p className="text-xs sm:text-base md:text-xl text-white/95 mb-4 md:mb-10 leading-relaxed max-w-2xl mx-auto opacity-90 line-clamp-2 sm:line-clamp-none">
                                                        {slide.subtitle}
                                                    </p>

                                                    {slide.link && (
                                                        <div className="animate-fade-in-up">
                                                            <a
                                                                href={slide.link}
                                                                target={slide.link?.startsWith('http') ? "_blank" : "_self"}
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-2 px-5 py-2 md:px-10 md:py-4 bg-white text-purple-700 font-bold rounded-full hover:bg-purple-50 hover:scale-105 transition-all shadow-xl hover:shadow-2xl text-xs md:text-lg"
                                                            >
                                                                ดูรายละเอียด
                                                                <ChevronRight className="w-4 h-4 md:w-5 md:h-5 transition-transform group-hover:translate-x-1" />
                                                            </a>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Navigation Arrows */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setCurrentSlide((prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length);
                            }}
                            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 transition-all z-30 opacity-0 group-hover:opacity-100 md:opacity-100"
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
                            }}
                            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 transition-all z-30 opacity-0 group-hover:opacity-100 md:opacity-100"
                        >
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Dots Navigation */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                        {bannerSlides.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentSlide(index)}
                                className={`transition-all duration-300 ${index === currentSlide
                                    ? 'w-8 h-2 bg-purple-600 rounded-full'
                                    : 'w-2 h-2 bg-white/50 rounded-full hover:bg-white/70 shadow-sm'
                                    }`}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* Filter Bar - Below Categories */}
            <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-20">
                <div className="container mx-auto px-4">
                    <div
                        className="flex items-center gap-2 overflow-x-auto py-3 hide-scrollbar"
                        style={{
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none',
                            WebkitOverflowScrolling: 'touch'
                        }}
                    >
                        {/* Filter Button */}
                        <button
                            onClick={() => navigate('/advisors')}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-gray-300 text-gray-700 text-sm font-medium whitespace-nowrap hover:bg-gray-50 transition-colors"
                        >
                            <Filter className="w-3.5 h-3.5" />
                            <span>ตัวกรอง</span>
                        </button>

                        <div className="w-px h-6 bg-gray-200 mx-1 flex-shrink-0" />

                        {/* Category Pills */}
                        {specialtyOptions.map((category) => {
                            const isSelected = selectedCategory === category;

                            return (
                                <button
                                    key={category}
                                    onClick={() => handleCategorySelect(category)}
                                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-sm font-medium whitespace-nowrap transition-all ${isSelected
                                        ? 'bg-purple-100 text-purple-700 border-purple-200'
                                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    {/* Icon could be mapped if needed, or just use generic/none */}
                                    {category === 'ทั้งหมด' && <Grid3x3 className="w-3.5 h-3.5" />}
                                    <span>{category}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Online Advisors Section */}
            {onlineAdvisors.length > 0 && (
                <section className="py-12 md:py-24 bg-white">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="text-center mb-12">
                            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1.5 rounded-full mb-3">
                                <Wifi className="w-3.5 h-3.5" />
                                <span className="text-xs font-semibold">ออนไลน์</span>
                            </div>
                            <h2 className="text-2xl md:text-3xl font-extrabold mb-3">หมอดูที่กำลังออนไลน์</h2>
                            <p className="text-base text-gray-600">หมอดูพร้อมให้คำปรึกษาตอนนี้</p>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-6 max-w-md sm:max-w-none mx-auto">
                            {onlineAdvisors.map((advisor, index) => (
                                <div
                                    key={advisor.id || advisor._id}
                                    className="group bg-white rounded-xl sm:rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100"
                                    onClick={() => navigate(`/advisor/${advisor.id || advisor._id}`)}
                                >
                                    {/* Image Section with Gradient Overlay */}
                                    <div className="relative overflow-hidden">
                                        <img
                                            src={advisor.avatar}
                                            alt={advisor.name}
                                            className="w-full h-32 sm:h-40 md:h-52 object-cover group-hover:scale-105 transition-transform duration-300"
                                        />

                                        {/* Gradient Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>

                                        {/* Online Status Indicator */}
                                        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-1">
                                            <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full border border-white sm:border-2 border-white shadow-lg animate-pulse"></div>
                                            <span className="text-[10px] sm:text-xs font-semibold text-white bg-black/50 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 rounded-full hidden sm:inline">
                                                ออนไลน์
                                            </span>
                                        </div>

                                        {/* HOT Badge */}
                                        {advisor.isHot && (
                                            <div className="absolute top-2 left-2 sm:top-3 sm:left-3">
                                                <div className="bg-gradient-to-r from-red-600 to-red-500 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded sm:rounded-lg text-[10px] sm:text-xs font-bold shadow-lg flex items-center gap-0.5 sm:gap-1">
                                                    <span>🔥</span>
                                                    <span className="hidden sm:inline">HOT</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Content Section */}
                                    <div className="p-2 sm:p-3 md:p-4">
                                        {/* Name with Verification Badge */}
                                        <div className="flex items-start justify-between mb-1 sm:mb-2">
                                            <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 flex-1 line-clamp-1 pr-1">
                                                {advisor.name}
                                            </h3>
                                            <div className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                                                <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                        </div>

                                        {/* Specialties */}
                                        <p className="text-[10px] sm:text-xs text-gray-500 mb-1 sm:mb-2 line-clamp-1 leading-relaxed">
                                            {advisor.bio}
                                        </p>

                                        {/* Contact Methods */}
                                        <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                                            <div className="flex items-center gap-0.5 sm:gap-1 text-green-600">
                                                <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                                            </div>
                                            <div className="flex items-center gap-0.5 sm:gap-1 text-blue-600">
                                                <Phone className="w-3 h-3 sm:w-4 sm:h-4" />
                                            </div>
                                            <div className="flex items-center gap-0.5 sm:gap-1 text-purple-600">
                                                <Video className="w-3 h-3 sm:w-4 sm:h-4" />
                                            </div>
                                        </div>

                                        {/* Rating Section */}
                                        <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3 md:mb-4 pb-2 sm:pb-3 border-b border-gray-100">
                                            <div className="flex items-center gap-0.5">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        className={`w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 ${i < Math.floor(advisor.rating)
                                                            ? 'fill-yellow-400 text-yellow-400'
                                                            : 'fill-gray-200 text-gray-200'
                                                            }`}
                                                    />
                                                ))}
                                            </div>
                                            <span className="text-xs sm:text-sm font-semibold text-gray-900">{advisor.rating}</span>
                                            <span className="text-[10px] sm:text-xs text-gray-400">({advisor.reviews || 0})</span>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex items-center gap-2 mt-2">
                                            {/* Profile Button */}
                                            <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-1.5 sm:py-2 md:py-3 rounded-lg sm:rounded-xl flex items-center justify-center gap-1 transition-all duration-300 font-semibold text-[10px] sm:text-xs md:text-sm">
                                                <span className="hidden sm:inline">โปรไฟล์</span>
                                                <span className="sm:hidden">โปรไฟล์</span>
                                            </button>

                                            {/* Price Button */}
                                            <button className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-1.5 sm:py-2 md:py-3 rounded-lg sm:rounded-xl flex items-center justify-center gap-1 transition-all duration-300 shadow-md hover:shadow-lg group-hover:scale-[1.02]">
                                                <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 rounded-full bg-white/20 flex items-center justify-center text-[8px] sm:text-[10px]">$</span>
                                                <span className="text-[10px] sm:text-xs md:text-sm font-bold">
                                                    {advisor.quickQuestionPrice > 0 && advisor.pricePerSession > 0
                                                        ? `${advisor.quickQuestionPrice}-${advisor.pricePerSession}`
                                                        : advisor.pricePerSession > 0
                                                            ? `${advisor.pricePerSession}`
                                                            : '0'
                                                    } เครดิต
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
            )}

            {/* Featured Advisors */}
            <section className="py-12 md:py-24 bg-purple-50/50">
                <div className="container mx-auto px-4 md:px-6">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-3 py-1.5 rounded-full mb-2">
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span className="text-xs font-semibold">ยอดนิยม</span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-extrabold mb-2 leading-tight">หมอดูแนะนำ</h2>
                        <p className="text-base text-gray-600 leading-snug">พบกับหมอดูและที่ปรึกษาชั้นนำของเรา</p>
                    </div>
                    {/* Mobile: Horizontal Scroll, Desktop: Grid */}
                    <div className="md:hidden -mx-4 px-4">
                        <div
                            className="overflow-x-auto hide-scrollbar pb-4"
                            style={{
                                WebkitOverflowScrolling: 'touch',
                                scrollSnapType: 'x mandatory',
                                scrollBehavior: 'smooth'
                            }}
                        >
                            <div className="flex gap-4" style={{ display: 'inline-flex', width: 'max-content', flexWrap: 'nowrap' }}>
                                {featuredAdvisors.map((advisor, index) => (
                                    <div
                                        key={advisor.id}
                                        className="group bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 flex-shrink-0"
                                        style={{
                                            width: '200px',
                                            scrollSnapAlign: 'start',
                                            scrollSnapStop: 'always'
                                        }}
                                        onClick={() => navigate(`/advisor/${advisor.id}`)}
                                    >
                                        {/* Image Section with Gradient Overlay */}
                                        <div className="relative overflow-hidden">
                                            <img
                                                src={advisor.avatar}
                                                alt={advisor.name}
                                                className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                                            />

                                            {/* Gradient Overlay */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>

                                            {/* Online Status Indicator */}
                                            <div className="absolute top-2 right-2 flex items-center gap-1">
                                                <div className="w-2 h-2 bg-green-500 rounded-full border border-white shadow-lg animate-pulse"></div>
                                                <span className="text-[10px] font-semibold text-white bg-black/50 backdrop-blur-sm px-1.5 py-0.5 rounded-full hidden sm:inline">
                                                    ออนไลน์
                                                </span>
                                            </div>

                                            {/* HOT Badge */}
                                            {index === 0 && (
                                                <div className="absolute top-2 left-2">
                                                    <div className="bg-gradient-to-r from-red-600 to-red-500 text-white px-2 py-0.5 rounded text-[10px] font-bold shadow-lg flex items-center gap-0.5">
                                                        <span>🔥</span>
                                                        <span className="hidden sm:inline">HOT</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Content Section */}
                                        <div className="p-2">
                                            {/* Name with Verification Badge */}
                                            <div className="flex items-start justify-between mb-1">
                                                <h3 className="text-sm font-bold text-gray-900 flex-1 line-clamp-1 pr-1">
                                                    {advisor.name}
                                                </h3>
                                                <div className="w-4 h-4 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                                                    <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                </div>
                                            </div>

                                            {/* Specialties */}
                                            <p className="text-[10px] text-gray-500 mb-1 line-clamp-1 leading-relaxed">
                                                {advisor.bio}
                                            </p>

                                            {/* Contact Methods */}
                                            <div className="flex items-center gap-1 mb-2">
                                                <div className="flex items-center gap-0.5 text-green-600">
                                                    <MessageCircle className="w-3 h-3" />
                                                </div>
                                                <div className="flex items-center gap-0.5 text-blue-600">
                                                    <Phone className="w-3 h-3" />
                                                </div>
                                                <div className="flex items-center gap-0.5 text-purple-600">
                                                    <Video className="w-3 h-3" />
                                                </div>
                                            </div>

                                            {/* Rating Section */}
                                            <div className="flex items-center gap-1 mb-2 pb-2 border-b border-gray-100">
                                                <div className="flex items-center gap-0.5">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`w-3 h-3 ${i < Math.floor(advisor.rating)
                                                                ? 'fill-yellow-400 text-yellow-400'
                                                                : 'fill-gray-200 text-gray-200'
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-xs font-semibold text-gray-900">{advisor.rating}</span>
                                                <span className="text-[10px] text-gray-400">({advisor.reviews || 88})</span>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex items-center gap-1.5 mt-2">
                                                {/* Profile Button */}
                                                <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-1.5 rounded-lg flex items-center justify-center gap-1 transition-all duration-300 font-semibold text-[10px]">
                                                    โปรไฟล์
                                                </button>

                                                {/* Price Button */}
                                                <button className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-1.5 rounded-lg flex items-center justify-center gap-1 transition-all duration-300 shadow-md hover:shadow-lg group-hover:scale-[1.02]">
                                                    <span className="w-3 h-3 rounded-full bg-white/20 flex items-center justify-center text-[8px]">$</span>
                                                    <span className="text-[10px] font-bold">
                                                        {advisor.quickQuestionPrice > 0 && advisor.pricePerSession > 0
                                                            ? `${advisor.quickQuestionPrice}-${advisor.pricePerSession}`
                                                            : advisor.pricePerSession > 0
                                                                ? `${advisor.pricePerSession}`
                                                                : '0'
                                                        } เครดิต
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Desktop: Grid Layout */}
                    <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6 max-w-none mx-auto">
                        {featuredAdvisors.map((advisor, index) => (
                            <div
                                key={advisor.id}
                                className="group bg-white rounded-xl sm:rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100"
                                onClick={() => navigate(`/advisor/${advisor.id}`)}
                            >
                                {/* Image Section with Gradient Overlay */}
                                <div className="relative overflow-hidden">
                                    <img
                                        src={advisor.avatar}
                                        alt={advisor.name}
                                        className="w-full h-32 sm:h-40 md:h-52 object-cover group-hover:scale-105 transition-transform duration-300"
                                    />

                                    {/* Gradient Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>

                                    {/* Online Status Indicator */}
                                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-1">
                                        <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full border border-white sm:border-2 border-white shadow-lg animate-pulse"></div>
                                        <span className="text-[10px] sm:text-xs font-semibold text-white bg-black/50 backdrop-blur-sm px-1.5 sm:px-2 py-0.5 rounded-full hidden sm:inline">
                                            ออนไลน์
                                        </span>
                                    </div>

                                    {/* HOT Badge */}
                                    {index === 0 && (
                                        <div className="absolute top-2 left-2 sm:top-3 sm:left-3">
                                            <div className="bg-gradient-to-r from-red-600 to-red-500 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded sm:rounded-lg text-[10px] sm:text-xs font-bold shadow-lg flex items-center gap-0.5 sm:gap-1">
                                                <span>🔥</span>
                                                <span className="hidden sm:inline">HOT</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Content Section */}
                                <div className="p-2 sm:p-3 md:p-4">
                                    {/* Name with Verification Badge */}
                                    <div className="flex items-start justify-between mb-1 sm:mb-2">
                                        <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 flex-1 line-clamp-1 pr-1">
                                            {advisor.name}
                                        </h3>
                                        <div className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                                            <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    </div>

                                    {/* Specialties */}
                                    <p className="text-[10px] sm:text-xs text-gray-500 mb-1 sm:mb-2 line-clamp-1 leading-relaxed">
                                        {advisor.bio}
                                    </p>

                                    {/* Contact Methods */}
                                    <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                                        <div className="flex items-center gap-0.5 sm:gap-1 text-green-600">
                                            <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                                        </div>
                                        <div className="flex items-center gap-0.5 sm:gap-1 text-blue-600">
                                            <Phone className="w-3 h-3 sm:w-4 sm:h-4" />
                                        </div>
                                        <div className="flex items-center gap-0.5 sm:gap-1 text-purple-600">
                                            <Video className="w-3 h-3 sm:w-4 sm:h-4" />
                                        </div>
                                    </div>

                                    {/* Rating Section */}
                                    <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3 md:mb-4 pb-2 sm:pb-3 border-b border-gray-100">
                                        <div className="flex items-center gap-0.5">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 ${i < Math.floor(advisor.rating)
                                                        ? 'fill-yellow-400 text-yellow-400'
                                                        : 'fill-gray-200 text-gray-200'
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                        <span className="text-xs sm:text-sm font-semibold text-gray-900">{advisor.rating}</span>
                                        <span className="text-[10px] sm:text-xs text-gray-400">({advisor.reviews || 88})</span>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-2 mt-2">
                                        {/* Profile Button */}
                                        <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-1.5 sm:py-2 md:py-3 rounded-lg sm:rounded-xl flex items-center justify-center gap-1 transition-all duration-300 font-semibold text-[10px] sm:text-xs md:text-sm">
                                            <span className="hidden sm:inline">โปรไฟล์</span>
                                            <span className="sm:hidden">โปรไฟล์</span>
                                        </button>

                                        {/* Price Button */}
                                        <button className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-1.5 sm:py-2 md:py-3 rounded-lg sm:rounded-xl flex items-center justify-center gap-1 transition-all duration-300 shadow-md hover:shadow-lg group-hover:scale-[1.02]">
                                            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 rounded-full bg-white/20 flex items-center justify-center text-[8px] sm:text-[10px]">$</span>
                                            <span className="text-[10px] sm:text-xs md:text-sm font-bold">
                                                {advisor.quickQuestionPrice > 0 && advisor.pricePerSession > 0
                                                    ? `${advisor.quickQuestionPrice}-${advisor.pricePerSession}`
                                                    : advisor.pricePerSession > 0
                                                        ? `${advisor.pricePerSession}`
                                                        : '0'
                                                } เครดิต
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

                    {/* Mobile: Horizontal Scroll (Single Row), Desktop: Grid */}
                    <div className="md:hidden -mx-4 px-4">
                        <div
                            className="overflow-x-auto hide-scrollbar pb-4"
                            style={{
                                WebkitOverflowScrolling: 'touch',
                                scrollSnapType: 'x mandatory',
                                scrollBehavior: 'smooth',
                                display: 'flex',
                                gap: '1rem'
                            }}
                        >
                            <div className="flex gap-4" style={{ display: 'inline-flex', width: 'max-content', flexWrap: 'nowrap' }}>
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
                                        // Color hover effect logic based on index (cyclic)
                                        const hoverColors = ['text-purple-200', 'text-pink-200', 'text-amber-200', 'text-indigo-200', 'text-emerald-200', 'text-teal-200'];
                                        const hoverColorClass = `group-hover:${hoverColors[index % hoverColors.length]}`;

                                        return (
                                            <div
                                                key={article.id}
                                                className="group cursor-pointer flex-shrink-0"
                                                style={{
                                                    width: '280px',
                                                    scrollSnapAlign: 'start',
                                                    scrollSnapStop: 'always'
                                                }}
                                                onClick={() => navigate(article.id.toString().startsWith('static_') ? `/articles` : `/article/${article.id}`)}
                                            >
                                                <div
                                                    className="relative h-[200px] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
                                                    style={{
                                                        backgroundImage: `url(${article.image})`,
                                                        backgroundSize: 'cover',
                                                        backgroundPosition: 'center'
                                                    }}
                                                >
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                                                    <div className="absolute inset-0 p-4 flex flex-col justify-end text-white">
                                                        <h3 className={`text-base font-bold mb-2 ${hoverColorClass} transition-colors drop-shadow-lg`}>
                                                            {article.title}
                                                        </h3>
                                                        <p className="text-xs text-white/90 drop-shadow-md">{article.date}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    });
                                })()}
                            </div>
                        </div>
                    </div>

                    {/* Desktop: Grid Layout */}
                    <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-7xl mx-auto">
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
                                const gridClass = isLarge ? 'lg:row-span-2' : '';
                                const heightClass = isLarge ? 'min-h-[320px]' : 'h-[200px]';
                                const titleSize = isLarge ? 'text-xl' : 'text-base';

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
                                            <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                                                <h3 className={`${titleSize} font-bold mb-2 ${hoverColorClass} transition-colors drop-shadow-lg`}>
                                                    {article.title}
                                                </h3>
                                                <p className="text-sm text-white/90 drop-shadow-md">{article.date}</p>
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
                    <button
                        onClick={() => navigate('/articles')}
                        className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 mx-auto"
                    >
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
