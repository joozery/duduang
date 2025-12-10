import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { Rating } from '../../components/ui/Rating';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { api } from '../../services/api';
import { Search, SlidersHorizontal, X } from 'lucide-react';

export const AdvisorsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const [advisors, setAdvisors] = useState([]);
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);

    const [filters, setFilters] = useState({
        searchQuery: searchParams.get('search') || '',
        categories: searchParams.get('category') ? [searchParams.get('category')] : [],
        minRating: searchParams.get('minRating') || '',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        sortBy: searchParams.get('sortBy') || 'rating',
        sortOrder: searchParams.get('sortOrder') || 'desc',
    });

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        loadAdvisors();
    }, [filters]);

    const loadData = async () => {
        const cats = await api.getCategories();
        setCategories(cats);
    };

    const loadAdvisors = async () => {
        setIsLoading(true);
        try {
            const data = await api.getAdvisors(filters);
            setAdvisors(data);
        } catch (error) {
            console.error('Error loading advisors:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearchChange = (e) => {
        setFilters(prev => ({ ...prev, searchQuery: e.target.value }));
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const toggleCategory = (categoryId) => {
        setFilters(prev => {
            const categories = prev.categories.includes(categoryId)
                ? prev.categories.filter(id => id !== categoryId)
                : [...prev.categories, categoryId];
            return { ...prev, categories };
        });
    };

    const clearFilters = () => {
        setFilters({
            searchQuery: '',
            categories: [],
            minRating: '',
            minPrice: '',
            maxPrice: '',
            sortBy: 'rating',
            sortOrder: 'desc',
        });
        setSearchParams({});
    };

    const getCategoryById = (id) => {
        return categories.find(cat => cat.id === id);
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="container mx-auto px-6 py-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-3xl font-extrabold mb-2">หมอดูและที่ปรึกษา</h1>
                            <p className="text-gray-600">ค้นหาหมอดูที่เหมาะกับคุณ</p>
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => navigate('/')}
                        >
                            กลับหน้าแรก
                        </Button>
                    </div>

                    {/* Search Bar */}
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <Input
                                placeholder="ค้นหาชื่อหมอดูหรือคำอธิบาย..."
                                value={filters.searchQuery}
                                onChange={handleSearchChange}
                                leftIcon={<Search className="w-5 h-5" />}
                            />
                        </div>
                        <Button
                            variant={showFilters ? 'primary' : 'outline'}
                            onClick={() => setShowFilters(!showFilters)}
                        >
                            <SlidersHorizontal className="w-5 h-5" />
                            ตัวกรอง
                        </Button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                <div className="grid lg:grid-cols-4 gap-8">
                    {/* Filters Sidebar */}
                    <div className={`lg:block ${showFilters ? 'block' : 'hidden'}`}>
                        <Card variant="elevated" padding="lg" className="sticky top-32">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold">ตัวกรอง</h3>
                                {(filters.categories.length > 0 || filters.minRating || filters.minPrice || filters.maxPrice) && (
                                    <button
                                        onClick={clearFilters}
                                        className="text-sm text-primary-600 hover:text-primary-700 font-semibold"
                                    >
                                        ล้างทั้งหมด
                                    </button>
                                )}
                            </div>

                            <div className="space-y-6">
                                {/* Categories */}
                                <div>
                                    <h4 className="font-semibold mb-3">ประเภท</h4>
                                    <div className="space-y-2">
                                        {categories.map(category => (
                                            <label
                                                key={category.id}
                                                className="flex items-center gap-2 cursor-pointer"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={filters.categories.includes(category.id)}
                                                    onChange={() => toggleCategory(category.id)}
                                                    className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-2 focus:ring-primary-500"
                                                />
                                                <span className="text-sm">{category.nameTh}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Rating Filter */}
                                <div>
                                    <h4 className="font-semibold mb-3">คะแนนขั้นต่ำ</h4>
                                    <Select
                                        value={filters.minRating}
                                        onChange={(e) => handleFilterChange('minRating', e.target.value)}
                                        options={[
                                            { value: '', label: 'ทั้งหมด' },
                                            { value: '4.5', label: '4.5 ดาวขึ้นไป' },
                                            { value: '4.0', label: '4.0 ดาวขึ้นไป' },
                                            { value: '3.5', label: '3.5 ดาวขึ้นไป' },
                                        ]}
                                    />
                                </div>

                                {/* Price Range */}
                                <div>
                                    <h4 className="font-semibold mb-3">ช่วงราคา (บาท/ชม.)</h4>
                                    <div className="space-y-3">
                                        <Input
                                            type="number"
                                            placeholder="ราคาต่ำสุด"
                                            value={filters.minPrice}
                                            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                                        />
                                        <Input
                                            type="number"
                                            placeholder="ราคาสูงสุด"
                                            value={filters.maxPrice}
                                            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                        />
                                    </div>
                                </div>

                                {/* Sort By */}
                                <div>
                                    <h4 className="font-semibold mb-3">เรียงตาม</h4>
                                    <Select
                                        value={filters.sortBy}
                                        onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                                        options={[
                                            { value: 'rating', label: 'คะแนนสูงสุด' },
                                            { value: 'reviews', label: 'รีวิวมากสุด' },
                                            { value: 'price', label: 'ราคา' },
                                        ]}
                                    />
                                    <div className="mt-2 flex gap-2">
                                        <Button
                                            size="sm"
                                            variant={filters.sortOrder === 'asc' ? 'primary' : 'outline'}
                                            onClick={() => handleFilterChange('sortOrder', 'asc')}
                                            className="flex-1"
                                        >
                                            น้อย → มาก
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant={filters.sortOrder === 'desc' ? 'primary' : 'outline'}
                                            onClick={() => handleFilterChange('sortOrder', 'desc')}
                                            className="flex-1"
                                        >
                                            มาก → น้อย
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Advisors Grid */}
                    <div className="lg:col-span-3">
                        {/* Active Filters */}
                        {filters.categories.length > 0 && (
                            <div className="mb-6 flex flex-wrap gap-2">
                                {filters.categories.map(catId => {
                                    const category = getCategoryById(catId);
                                    return category ? (
                                        <Badge
                                            key={catId}
                                            variant="primary"
                                            className="cursor-pointer"
                                            onClick={() => toggleCategory(catId)}
                                        >
                                            {category.nameTh}
                                            <X className="w-3 h-3 ml-1" />
                                        </Badge>
                                    ) : null;
                                })}
                            </div>
                        )}

                        {/* Results Count */}
                        <p className="text-gray-600 mb-6">
                            พบ {advisors.length} หมอดู
                        </p>

                        {/* Loading State */}
                        {isLoading ? (
                            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {[...Array(6)].map((_, i) => (
                                    <Card key={i} variant="elevated" padding="lg" className="animate-pulse">
                                        <div className="h-48 bg-gray-200 rounded-lg mb-4" />
                                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                                        <div className="h-4 bg-gray-200 rounded w-1/2" />
                                    </Card>
                                ))}
                            </div>
                        ) : advisors.length === 0 ? (
                            <Card variant="elevated" padding="lg" className="text-center py-12">
                                <p className="text-gray-500 text-lg">ไม่พบหมอดูที่ตรงกับเงื่อนไข</p>
                                <Button variant="outline" onClick={clearFilters} className="mt-4">
                                    ล้างตัวกรอง
                                </Button>
                            </Card>
                        ) : (
                            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {advisors.map(advisor => (
                                    <Card
                                        key={advisor.id}
                                        variant="elevated"
                                        hoverable
                                        padding="lg"
                                        className="cursor-pointer"
                                        onClick={() => navigate(`/advisor/${advisor.id}`)}
                                    >
                                        <div className="flex flex-col items-center text-center mb-4">
                                            <Avatar
                                                src={advisor.avatar}
                                                alt={advisor.name}
                                                size="xl"
                                                className="mb-4"
                                            />
                                            <Badge variant="success" size="sm">
                                                พร้อมให้บริการ
                                            </Badge>
                                        </div>

                                        <h3 className="text-xl font-bold mb-2">{advisor.name}</h3>
                                        <Rating value={advisor.rating} showValue size="sm" className="mb-3" />

                                        <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                                            {advisor.bio}
                                        </p>

                                        {/* Categories */}
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {advisor.categories.slice(0, 2).map(catId => {
                                                const cat = getCategoryById(catId);
                                                return cat ? (
                                                    <Badge key={catId} variant="secondary" size="sm">
                                                        {cat.nameTh}
                                                    </Badge>
                                                ) : null;
                                            })}
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t-2 border-gray-100">
                                            <span className="text-sm text-gray-600">เริ่มต้น</span>
                                            <span className="text-xl font-extrabold text-primary-600">
                                                ฿{advisor.pricePerHour}/ชม.
                                            </span>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
