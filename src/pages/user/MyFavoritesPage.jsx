import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../../services/axios';
import { Search, Heart, Star, MapPin, User, ChevronRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const MyFavoritesPage = () => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchFavorites();
    }, []);

    const fetchFavorites = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('/users/favorites');
            if (response.data.success) {
                // Ensure data is an array and filter out any null/undefined entries
                const validFavorites = (response.data.data || [])
                    .map(fav => typeof fav === 'string' ? null : fav) // If API returns IDs, we can't show much, but usually it populates
                    .filter(fav => fav !== null);

                setFavorites(validFavorites);
            }
        } catch (error) {
            console.error('Error fetching favorites:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveFavorite = async (advisorId, e) => {
        e.preventDefault();
        e.stopPropagation();

        try {
            const response = await axiosInstance.put(`/users/favorites/${advisorId}`);
            if (response.data.success) {
                // Remove locally
                setFavorites(prev => prev.filter(adv => adv._id !== advisorId && adv.id !== advisorId));
            }
        } catch (error) {
            console.error('Error removing favorite:', error);
        }
    };

    // Filter logic
    const filteredFavorites = favorites.filter(advisor => {
        if (!searchTerm) return true;
        const name = advisor.displayName || advisor.user?.name || '';
        const nameMatch = name.toLowerCase().includes(searchTerm.toLowerCase());
        const specialtyMatch = advisor.specialties?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
        return nameMatch || specialtyMatch;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <Heart className="w-6 h-6 text-red-500 fill-current" />
                            รายการหมอดูที่ถูกใจ
                        </h1>
                        <p className="text-gray-600 mt-1">
                            หมอดูที่คุณกดถูกใจไว้ เพื่อการเข้าถึงที่รวดเร็ว
                        </p>
                    </div>

                    {/* Search */}
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="ค้นหาหมอดูที่ถูกใจ..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                    </div>
                </div>

                {/* Content */}
                {filteredFavorites.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Heart className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                            {searchTerm ? 'ไม่พบรายการที่ค้นหา' : 'ยังไม่มีรายการโปรด'}
                        </h3>
                        <p className="text-gray-500 mb-6">
                            {searchTerm
                                ? 'ลองใช้คำค้นหาอื่นดูอีกครั้ง'
                                : 'คุณยังไม่ได้กดถูกใจหมอดูคนใดเลย ลองค้นหาหมอดูที่น่าสนใจดูสิ!'}
                        </p>
                        {!searchTerm && (
                            <Link to="/advisors">
                                <Button className="bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-200">
                                    ค้นหาหมอดู
                                </Button>
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredFavorites.map((advisor) => (
                            <Link
                                key={advisor._id || advisor.id}
                                to={`/advisor/${advisor._id || advisor.id}`}
                                className="group bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all overflow-hidden flex flex-col"
                            >
                                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                                    {advisor.user?.avatar || advisor.profileImage || advisor.avatar ? (
                                        <img
                                            src={advisor.user?.avatar || advisor.profileImage || advisor.avatar}
                                            alt={advisor.displayName || advisor.user?.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://via.placeholder.com/400x300?text=No+Image";
                                                e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400"><svg class="w-12 h-12" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>';
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <User className="w-12 h-12" />
                                        </div>
                                    )}

                                    <button
                                        onClick={(e) => handleRemoveFavorite(advisor._id || advisor.id, e)}
                                        className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:bg-white text-red-500 transition-colors z-10"
                                        title="นำออกจากรายการโปรด"
                                    >
                                        <Heart className="w-4 h-4 fill-current" />
                                    </button>

                                    <div className="absolute top-3 left-3 px-2 py-1 bg-black/50 backdrop-blur-sm rounded-lg text-white text-xs font-medium flex items-center gap-1">
                                        <Star className="w-3 h-3 text-yellow-400 fill-current" />
                                        {advisor.rating ? Number(advisor.rating).toFixed(1) : '5.0'} ({advisor.totalReviews || advisor.reviewCount || 0})
                                    </div>
                                </div>

                                <div className="p-4 flex-1 flex flex-col">
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <h3 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors line-clamp-1">
                                            {advisor.displayName || advisor.user?.name || 'ไม่ระบุชื่อ'}
                                        </h3>
                                    </div>

                                    <div className="space-y-2 mb-4">
                                        <div className="flex flex-wrap gap-1">
                                            {advisor.specialties?.slice(0, 3).map((spec, idx) => (
                                                <span key={idx} className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-xs">
                                                    {spec}
                                                </span>
                                            ))}
                                            {advisor.specialties?.length > 3 && (
                                                <span className="px-2 py-0.5 bg-gray-50 text-gray-600 rounded text-xs">
                                                    +{advisor.specialties.length - 3}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center text-xs text-gray-500">
                                            <MapPin className="w-3 h-3 mr-1" />
                                            {advisor.isOnline ? 'Online' : 'Offline'}
                                        </div>
                                    </div>

                                    <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between">
                                        <div className="text-purple-600 font-bold">
                                            {advisor.promotionalPrice || advisor.pricePerSession || 0} บาท
                                            <span className="text-xs text-gray-500 font-normal">/นาที</span>
                                        </div>
                                        <div className="text-xs text-purple-600 group-hover:underline flex items-center">
                                            ดูโปรไฟล์ <ChevronRight className="w-3 h-3" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
