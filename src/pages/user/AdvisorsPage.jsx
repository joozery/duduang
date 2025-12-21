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

export const AdvisorsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const [advisors, setAdvisors] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);

    const [filters, setFilters] = useState({
        searchQuery: searchParams.get('search') || '',
        specialty: searchParams.get('specialty') || '',
        minRating: searchParams.get('minRating') || '',
        sortBy: searchParams.get('sortBy') || 'popular',
    });

    // Mock data with images
    useEffect(() => {
        setTimeout(() => {
            const mockAdvisors = [
                {
                    id: 1,
                    name: 'พิมพ์ พยากรณ์',
                    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
                    specialties: ['ไพ่ยิปซี', 'โหราศาสตร์', 'ไพ่ทาโรต์'],
                    rating: 4.9,
                    reviewCount: 88,
                    price: 89,
                    originalPrice: 189,
                    isHot: true,
                    isOnline: true,
                    contactMethods: { chat: true, phone: true, video: true }
                },
                {
                    id: 2,
                    name: 'มายา',
                    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
                    specialties: ['ไพ่ยิปซี', 'โหราศาสตร์', 'ดูดวงทั่วไป'],
                    rating: 4.9,
                    reviewCount: 30,
                    price: 101,
                    originalPrice: 201,
                    isHot: false,
                    isOnline: true,
                    contactMethods: { chat: true, phone: true, video: true }
                },
                {
                    id: 3,
                    name: 'อภิธรรม ดวงดี',
                    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
                    specialties: ['เลขศาสตร์', 'ฮวงจุ้ย', 'ดูดวงทั่วไป'],
                    rating: 4.5,
                    reviewCount: 15,
                    price: 179,
                    originalPrice: 279,
                    isHot: false,
                    isOnline: true,
                    contactMethods: { chat: true, phone: true, video: true }
                },
                {
                    id: 4,
                    name: 'Vinayaka',
                    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
                    specialties: ['ไพ่ยิปซี', 'โหราศาสตร์', 'ไพ่ทาโรต์'],
                    rating: 5.0,
                    reviewCount: 542,
                    price: 49,
                    originalPrice: 149,
                    isHot: false,
                    isOnline: true,
                    contactMethods: { chat: true, phone: true, video: true }
                },
                {
                    id: 5,
                    name: 'ครูแก้ว',
                    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400',
                    specialties: ['ดูดวงทั่วไป', 'โหราศาสตร์ไทย', 'ดวงชะตา'],
                    rating: 4.8,
                    reviewCount: 320,
                    price: 120,
                    originalPrice: 220,
                    isHot: false,
                    isOnline: true,
                    contactMethods: { chat: true, phone: true, video: true }
                },
                {
                    id: 6,
                    name: 'อาจารย์สมชาย',
                    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
                    specialties: ['การเงิน', 'การงาน', 'ธุรกิจ'],
                    rating: 4.7,
                    reviewCount: 156,
                    price: 99,
                    originalPrice: 199,
                    isHot: false,
                    isOnline: false,
                    contactMethods: { chat: true, phone: false, video: true }
                }
            ];
            setAdvisors(mockAdvisors);
            setIsLoading(false);
        }, 500);
    }, []);

    const handleSearchChange = (e) => {
        setFilters(prev => ({ ...prev, searchQuery: e.target.value }));
    };

    const clearFilters = () => {
        setFilters({
            searchQuery: '',
            specialty: '',
            minRating: '',
            sortBy: 'popular',
        });
    };

    const specialties = [
        'ทั้งหมด',
        'ดูดวงทั่วไป',
        'ความรัก',
        'การเงิน',
        'การงาน',
        'ไพ่ทาโรต์',
        'ไพ่ยิปซี',
        'เลขศาสตร์',
        'ฮวงจุ้ย'
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center gap-4 mb-3">
                        <div className="flex-1">
                            <h1 className="text-xl font-bold text-gray-900">หมอดูและที่ปรึกษา</h1>
                            <p className="text-xs text-gray-600">พบ {advisors.length} นักพยากรณ์</p>
                        </div>
                    </div>

                    {/* Search & Filters */}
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

                    {/* Quick Filters */}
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
                                        {specialties.map(spec => (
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
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">เรียงตาม</label>
                                    <select
                                        value={filters.sortBy}
                                        onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                        <option value="popular">ยอดนิยม</option>
                                        <option value="rating">คะแนนสูงสุด</option>
                                        <option value="price-low">ราคาต่ำ-สูง</option>
                                        <option value="price-high">ราคาสูง-ต่ำ</option>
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
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {advisors.map(advisor => (
                            <div
                                key={advisor.id}
                                onClick={() => navigate(`/advisor/${advisor.id}`)}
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
                                    {advisor.isOnline && (
                                        <div className="absolute top-2 right-2 px-2 py-1 bg-green-500 text-white rounded-full text-xs font-semibold flex items-center gap-1">
                                            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                                            ออนไลน์
                                        </div>
                                    )}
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

                                    {/* Price & Action */}
                                    <div className="flex items-center justify-between">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(`/advisor/${advisor.id}`);
                                            }}
                                            className="text-xs text-purple-600 hover:text-purple-700 font-semibold"
                                        >
                                            โปรไฟล์
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(`/advisor/${advisor.id}`);
                                            }}
                                            className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full text-xs font-bold hover:shadow-lg transition-all flex items-center gap-1"
                                        >
                                            <span>฿</span>
                                            <span>{advisor.price}-{advisor.originalPrice}</span>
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
