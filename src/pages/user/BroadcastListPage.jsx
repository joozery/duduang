import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import {
    Megaphone,
    Clock,
    MessageSquare,
    Plus,
    Search,
    Grid3x3,
    Sparkles,
    Star,
    Hash,
    Hand,
    Circle
} from 'lucide-react';
import axios from '../../services/axios';

const categoryLabels = {
    all: { label: 'ทั้งหมด', icon: Grid3x3, color: 'bg-gray-100 text-gray-700' },
    tarot: { label: 'ไพ่ยิปซี', icon: Sparkles, color: 'bg-purple-100 text-purple-700' },
    astrology: { label: 'โหราศาสตร์', icon: Star, color: 'bg-indigo-100 text-indigo-700' },
    numerology: { label: 'เลขศาสตร์', icon: Hash, color: 'bg-pink-100 text-pink-700' },
    palmistry: { label: 'ดูลายมือ', icon: Hand, color: 'bg-amber-100 text-amber-700' },
    crystalball: { label: 'แก้วโบกเต้า', icon: Circle, color: 'bg-teal-100 text-teal-700' },
    general: { label: 'ทั่วไป', icon: Grid3x3, color: 'bg-gray-100 text-gray-700' },
};

export const BroadcastListPage = () => {
    const [broadcasts, setBroadcasts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    useEffect(() => {
        fetchBroadcasts();
    }, [selectedCategory]);

    const fetchBroadcasts = async () => {
        try {
            setLoading(true);
            const params = {};
            if (selectedCategory !== 'all') {
                params.category = selectedCategory;
            }

            const response = await axios.get('/broadcasts', { params });
            setBroadcasts(response.data.data || []);
        } catch (error) {
            console.error('Error fetching broadcasts:', error);
            setBroadcasts([]);
        } finally {
            setLoading(false);
        }
    };

    const filteredBroadcasts = broadcasts.filter(broadcast => {
        if (!searchQuery) return true;
        return broadcast.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            broadcast.description.toLowerCase().includes(searchQuery.toLowerCase());
    });

    const getDaysRemaining = (expiresAt) => {
        const now = new Date();
        const expires = new Date(expiresAt);
        const diff = expires - now;
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        return days > 0 ? days : 0;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="container mx-auto px-4">
                    <div className="text-center py-20">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                        <p className="mt-4 text-gray-600">กำลังโหลด...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-4 max-w-7xl py-6 md:py-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">
                            บรอดแคสต์หาหมอดู
                        </h1>
                        <p className="text-sm text-gray-600">
                            ดูโพสต์ทั้งหมดที่ผู้ใช้กำลังหาหมอดู
                        </p>
                    </div>
                    <Link to="/broadcast">
                        <Button size="md" className="mt-4 md:mt-0 bg-gradient-to-r from-purple-600 to-pink-600">
                            <Plus className="w-4 h-4 mr-2" />
                            โพสต์ใหม่
                        </Button>
                    </Link>
                </div>

                {/* Search & Filter */}
                <div className="mb-6 space-y-4">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="ค้นหาโพสต์..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>

                    {/* Category Filter */}
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {Object.entries(categoryLabels).map(([key, { label, icon: Icon, color }]) => (
                            <button
                                key={key}
                                onClick={() => setSelectedCategory(key)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${selectedCategory === key
                                    ? color + ' ring-2 ring-offset-1 ring-current'
                                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Broadcasts Grid */}
                {filteredBroadcasts.length === 0 ? (
                    <Card className="text-center py-16">
                        <Megaphone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            ไม่พบโพสต์
                        </h3>
                        <p className="text-gray-600 mb-6">
                            {searchQuery || selectedCategory !== 'all'
                                ? 'ลองเปลี่ยนคำค้นหาหรือหมวดหมู่'
                                : 'ยังไม่มีโพสต์บรอดแคสต์'}
                        </p>
                        {!searchQuery && selectedCategory === 'all' && (
                            <Link to="/broadcast">
                                <Button>โพสต์บรอดแคสต์แรกของคุณ</Button>
                            </Link>
                        )}
                    </Card>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredBroadcasts.map((broadcast) => {
                            const daysRemaining = getDaysRemaining(broadcast.expiresAt);
                            const categoryInfo = categoryLabels[broadcast.category] || categoryLabels.general;
                            const CategoryIcon = categoryInfo.icon;

                            return (
                                <Card key={broadcast._id} className="hover:shadow-lg transition-all duration-200 group">
                                    <div className="p-4">
                                        {/* Header */}
                                        <div className="flex items-start gap-3 mb-3">
                                            <Avatar
                                                src={broadcast.user?.avatar}
                                                fallback={broadcast.user?.name}
                                                size="sm"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">
                                                    {broadcast.user?.name || 'ผู้ใช้'}
                                                </p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${categoryInfo.color}`}>
                                                        <CategoryIcon className="w-3 h-3" />
                                                        {categoryInfo.label}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <h3 className="text-base font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
                                            {broadcast.title}
                                        </h3>
                                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                            {broadcast.description}
                                        </p>

                                        {/* Footer */}
                                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                            <div className="flex items-center gap-3 text-xs text-gray-500">
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    <span>{daysRemaining} วัน</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <MessageSquare className="w-3.5 h-3.5" />
                                                    <span>{broadcast.responses?.length || 0}</span>
                                                </div>
                                            </div>
                                            <Link to={`/broadcast/${broadcast._id}`}>
                                                <Button variant="ghost" size="sm" className="text-xs">
                                                    ดูเพิ่มเติม
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
