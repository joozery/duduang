import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    Search,
    Filter,
    Star,
    MessageCircle,
    Phone,
    Video,
    Flame,
    ChevronDown
} from 'lucide-react';
import axiosInstance from '../../services/axios';

export const AdvisorsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const [advisors, setAdvisors] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);
    const [error, setError] = useState(null);

    const [filters, setFilters] = useState({
        searchQuery: searchParams.get('search') || '',
        specialty: searchParams.get('specialty') || '',
        minRating: searchParams.get('minRating') || '',
        status: searchParams.get('status') || '',
        sortBy: searchParams.get('sortBy') || 'newest',
    });

    // Fetch advisors from API
    useEffect(() => {
        fetchAdvisors();
    }, []);

    const fetchAdvisors = async () => {
        try {
            setIsLoading(true);
            setError(null);

            // Build query params
            const params = new URLSearchParams();
            params.append('verified', 'true'); // Only show verified advisors

            const response = await axiosInstance.get(`/advisors?${params.toString()}`);

            if (response.data.success) {
                const mappedAdvisors = response.data.data.map(advisor => ({
                    id: advisor._id,
                    _id: advisor._id,
                    name: advisor.displayName || advisor.user?.name || 'ไม่มีชื่อ',
                    image: advisor.user?.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
                    specialties: advisor.specialties || [],
                    rating: advisor.rating || 0,
                    reviewCount: advisor.totalReviews || 0,
                    price: advisor.pricePerSession || 0,
                    quickQuestionPrice: advisor.quickQuestionPrice || 0,
                    originalPrice: advisor.promotionalPrice || advisor.pricePerSession || 0,
                    isHot: advisor.isHot || false,
                    isOnline: advisor.isOnline || false,
                    contactMethods: advisor.contactMethods || { chat: true, phone: false, video: false },
                    experience: advisor.experience || 0,
                    description: advisor.description || ''
                }));

                setAdvisors(mappedAdvisors);
            } else {
                setError('ไม่สามารถโหลดข้อมูลหมอดูได้');
            }
        } catch (err) {
            console.error('Error fetching advisors:', err);
            setError(err.response?.data?.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearchChange = (e) => {
        setFilters(prev => ({ ...prev, searchQuery: e.target.value }));
    };

    const clearFilters = () => {
        setFilters({
            searchQuery: '',
            specialty: '',
            minRating: '',
            status: '',
            sortBy: 'newest',
        });
    };

    // Filter and sort advisors
    const filteredAdvisors = React.useMemo(() => {
        let filtered = [...advisors];

        // Search filter
        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            filtered = filtered.filter(advisor =>
                advisor.name.toLowerCase().includes(query) ||
                advisor.specialties.some(spec => spec.toLowerCase().includes(query))
            );
        }

        // Specialty filter
        if (filters.specialty) {
            filtered = filtered.filter(advisor =>
                advisor.specialties.includes(filters.specialty)
            );
        }

        // Rating filter
        if (filters.minRating) {
            const minRating = parseFloat(filters.minRating);
            filtered = filtered.filter(advisor => advisor.rating >= minRating);
        }

        // Status filter
        if (filters.status) {
            if (filters.status === 'online') {
                filtered = filtered.filter(advisor => advisor.isOnline);
            } else if (filters.status === 'offline') {
                filtered = filtered.filter(advisor => !advisor.isOnline);
            }
        }

        // Sort
        switch (filters.sortBy) {
            case 'rating':
                filtered.sort((a, b) => b.rating - a.rating);
                break;
            case 'price-low':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'popular':
                filtered.sort((a, b) => {
                    if (a.isHot !== b.isHot) return b.isHot - a.isHot;
                    return b.reviewCount - a.reviewCount;
                });
                break;
            case 'newest':
            default:
                // Default is newest (backend sends in createdAt: -1 order)
                // No client-side sorting needed to preserve Newest First
                break;
        }

        return filtered;
    }, [advisors, filters]);

    const [specialtyOptions, setSpecialtyOptions] = useState([]);

    useEffect(() => {
        fetchSpecialties();
    }, []);

    const fetchSpecialties = async () => {
        try {
            const res = await axiosInstance.get('/specialties');
            if (res.data.success) {
                // Sort by order or name
                const sorted = res.data.data.sort((a, b) => (a.order || 0) - (b.order || 0));
                const names = sorted.map(s => s.name);
                setSpecialtyOptions(['ทั้งหมด', ...names]);
            }
        } catch (error) {
            console.error('Error fetching specialties:', error);
            // Fallback
            setSpecialtyOptions(['ทั้งหมด', 'โหราศาสตร์', 'ไพ่ยิปซี']);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center gap-4 mb-3">
                        <div className="flex-1">
                            <h1 className="text-xl font-bold text-gray-900">หมอดูและที่ปรึกษา</h1>
                            <p className="text-xs text-gray-600">พบ {filteredAdvisors.length} นักพยากรณ์</p>
                        </div>
                    </div>

                    {/* Search & Filters */}
                    <div className="flex flex-col gap-3">
                        <div className="flex gap-2">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="ค้นหาชื่อหรือความเชี่ยวชาญ..."
                                    value={filters.searchQuery}
                                    onChange={handleSearchChange}
                                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                />
                            </div>
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${showFilters
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                <Filter className="w-4 h-4" />
                                <span className="hidden sm:inline">ตัวกรอง</span>
                            </button>
                        </div>

                        {/* Horizontal Filter Bar (Chips) */}
                        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
                            {specialtyOptions.map((spec) => {
                                const isActive = filters.specialty === (spec === 'ทั้งหมด' ? '' : spec);
                                return (
                                    <button
                                        key={spec}
                                        onClick={() => setFilters(prev => ({ ...prev, specialty: spec === 'ทั้งหมด' ? '' : spec }))}
                                        className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${isActive
                                            ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                            }`}
                                    >
                                        {spec}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Quick Filters (Expandable) */}
                    {showFilters && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">ความเชี่ยวชาญ</label>
                                    <select
                                        value={filters.specialty}
                                        onChange={(e) => setFilters(prev => ({ ...prev, specialty: e.target.value }))}
                                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                        {specialtyOptions.map(spec => (
                                            <option key={spec} value={spec === 'ทั้งหมด' ? '' : spec}>{spec}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">คะแนนขั้นต่ำ</label>
                                    <select
                                        value={filters.minRating}
                                        onChange={(e) => setFilters(prev => ({ ...prev, minRating: e.target.value }))}
                                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                        <option value="">ทั้งหมด</option>
                                        <option value="4.5">4.5+ ดาว</option>
                                        <option value="4.0">4.0+ ดาว</option>
                                        <option value="3.5">3.5+ ดาว</option>
                                    </select>
                                </div>

                                <div>
                                    <select
                                        value={filters.sortBy}
                                        onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                        <option value="newest">มาใหม่ล่าสุด</option>
                                        <option value="popular">ยอดนิยม</option>
                                        <option value="rating">คะแนนสูงสุด</option>
                                        <option value="price-low">ราคาต่ำ-สูง</option>
                                        <option value="price-high">ราคาสูง-ต่ำ</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">สถานะ</label>
                                    <select
                                        value={filters.status}
                                        onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                        <option value="">ทั้งหมด</option>
                                        <option value="online">กำลังออนไลน์</option>
                                        <option value="offline">ออฟไลน์</option>
                                    </select>
                                </div>

                                <div className="flex items-end">
                                    <button
                                        onClick={clearFilters}
                                        className="w-full px-3 py-1.5 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                    >
                                        ล้างตัวกรอง
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Advisors Grid */}
            <div className="max-w-7xl mx-auto px-4 py-6">
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <p className="text-red-700">{error}</p>
                        <button
                            onClick={fetchAdvisors}
                            className="mt-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                        >
                            ลองใหม่
                        </button>
                    </div>
                )}
                {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {[...Array(10)].map((_, i) => (
                            <div key={i} className="bg-white rounded-xl overflow-hidden shadow-sm animate-pulse">
                                <div className="h-48 bg-gray-200" />
                                <div className="p-3">
                                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredAdvisors.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg mb-2">ไม่พบหมอดูที่ตรงกับเงื่อนไข</p>
                        <button
                            onClick={clearFilters}
                            className="text-purple-600 hover:text-purple-700 font-semibold"
                        >
                            ล้างตัวกรอง
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {filteredAdvisors.map(advisor => (
                            <div
                                key={advisor._id || advisor.id}
                                onClick={() => navigate(`/advisor/${advisor._id || advisor.id}`)}
                                className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                            >
                                {/* Image */}
                                <div className="relative h-48 overflow-hidden">
                                    <img
                                        src={advisor.image}
                                        alt={advisor.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />

                                    {/* Badges */}
                                    <div className="absolute top-2 left-2 flex gap-2">
                                        {advisor.isHot && (
                                            <div className="px-2 py-1 bg-red-500 text-white rounded-md text-xs font-bold flex items-center gap-1">
                                                <Flame className="w-3 h-3" />
                                                HOT
                                            </div>
                                        )}
                                    </div>

                                    {/* Online Status */}
                                    <div className="absolute top-2 right-2 flex gap-1">
                                        {advisor.isOnline ? (
                                            <div className="px-2 py-1 bg-green-500/90 backdrop-blur-sm text-white rounded-full text-[10px] font-semibold flex items-center gap-1.5 shadow-sm border border-green-400">
                                                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse shadow-glow"></div>
                                                ออนไลน์
                                            </div>
                                        ) : (
                                            <div className="px-2 py-1 bg-gray-900/60 backdrop-blur-sm text-white/90 rounded-full text-[10px] font-medium flex items-center gap-1.5 shadow-sm border border-white/20">
                                                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                                                ออฟไลน์
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-3">
                                    {/* Name */}
                                    <h3 className="font-bold text-gray-900 mb-1 truncate">{advisor.name}</h3>

                                    {/* Specialties */}
                                    <p className="text-xs text-gray-600 mb-2 line-clamp-1">
                                        {advisor.specialties.join(', ')}
                                    </p>

                                    {/* Contact Methods */}
                                    <div className="flex items-center gap-2 mb-2">
                                        {advisor.contactMethods.chat && (
                                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                                                <MessageCircle className="w-3 h-3 text-blue-600" />
                                            </div>
                                        )}
                                        {advisor.contactMethods.phone && (
                                            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                                                <Phone className="w-3 h-3 text-green-600" />
                                            </div>
                                        )}
                                        {advisor.contactMethods.video && (
                                            <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                                                <Video className="w-3 h-3 text-purple-600" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Rating */}
                                    <div className="flex items-center gap-1 mb-3">
                                        {[...Array(5)].map((_, i) => (
                                            <Star
                                                key={i}
                                                className={`w-3 h-3 ${i < Math.floor(advisor.rating)
                                                    ? 'text-yellow-400 fill-current'
                                                    : 'text-gray-300'
                                                    }`}
                                            />
                                        ))}
                                        <span className="text-xs font-bold text-gray-900 ml-1">{advisor.rating}</span>
                                        <span className="text-xs text-gray-500">({advisor.reviewCount})</span>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-2 mt-3">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(`/advisor/${advisor._id || advisor.id}`);
                                            }}
                                            className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold hover:bg-gray-200 transition-colors"
                                        >
                                            โปรไฟล์
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(`/advisor/${advisor._id || advisor.id}`);
                                            }}
                                            className="flex-1 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg text-xs font-bold hover:shadow-md transition-all flex items-center justify-center gap-1 shadow-sm"
                                        >
                                            <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">$</span>
                                            <span>
                                                {advisor.quickQuestionPrice > 0 && advisor.price > 0
                                                    ? `${advisor.quickQuestionPrice}-${advisor.price}`
                                                    : advisor.originalPrice > advisor.price
                                                        ? `${advisor.price}-${advisor.originalPrice}`
                                                        : advisor.price > 0
                                                            ? `${advisor.price}`
                                                            : '0'
                                                } เครดิต
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
