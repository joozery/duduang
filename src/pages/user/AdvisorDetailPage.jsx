import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { Rating } from '../../components/ui/Rating';
import { Badge } from '../../components/ui/Badge';
import { api } from '../../services/api';
import { getCategoryIcon } from '../../utils/categoryIcons';
import {
    ArrowLeft,
    Calendar,
    Star,
    MessageCircle,
    Heart,
    Share2,
    Clock,
    CheckCircle,
} from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

export const AdvisorDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [advisor, setAdvisor] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFavorite, setIsFavorite] = useState(false);

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const [advisorData, reviewsData, categoriesData] = await Promise.all([
                api.getAdvisorById(id),
                api.getReviewsForAdvisor(id),
                api.getCategories(),
            ]);

            setAdvisor(advisorData);
            setReviews(reviewsData);
            setCategories(categoriesData);
        } catch (error) {
            console.error('Error loading advisor:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getCategoryById = (catId) => {
        return categories.find(cat => cat.id === catId);
    };

    const handleBooking = () => {
        navigate(`/booking/${id}`);
    };

    const toggleFavorite = () => {
        setIsFavorite(!isFavorite);
        // TODO: Call API to save/remove favorite
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: advisor?.name,
                text: advisor?.bio,
                url: window.location.href,
            });
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white to-purple-50 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (!advisor) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white to-purple-50 flex items-center justify-center">
                <Card variant="elevated" padding="lg" className="text-center">
                    <p className="text-gray-600 mb-4">ไม่พบข้อมูลหมอดู</p>
                    <Button variant="outline" onClick={() => navigate('/advisors')}>
                        กลับไปหน้ารายการ
                    </Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <Button
                        variant="ghost"
                        onClick={() => navigate('/advisors')}
                        className="mb-4"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        กลับไปหน้ารายการ
                    </Button>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Profile Section */}
                        <Card variant="elevated" padding="lg">
                            <div className="flex flex-col md:flex-row gap-6">
                                <Avatar
                                    src={advisor.avatar}
                                    alt={advisor.name}
                                    size="xl"
                                    className="w-32 h-32 mx-auto md:mx-0"
                                />
                                <div className="flex-1 text-center md:text-left">
                                    <div className="flex flex-col md:flex-row md:items-center gap-4 mb-3">
                                        <h1 className="text-3xl font-extrabold">{advisor.name}</h1>
                                        <Badge variant="success">พร้อมให้บริการ</Badge>
                                    </div>

                                    <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
                                        <Rating value={advisor.rating} showValue size="md" />
                                        <span className="text-gray-600">({advisor.reviewCount} รีวิว)</span>
                                    </div>

                                    <p className="text-gray-700 leading-relaxed mb-4">{advisor.bio}</p>

                                    {/* Categories */}
                                    <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                                        {advisor.categories.map(catId => {
                                            const category = getCategoryById(catId);
                                            return category ? (
                                                <Badge key={catId} variant="primary" className="flex items-center gap-1.5">
                                                    {getCategoryIcon(category.icon, 'w-4 h-4')}
                                                    {category.nameTh}
                                                </Badge>
                                            ) : null;
                                        })}
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Stats */}
                        <div className="grid grid-cols-3 gap-4">
                            <Card variant="glass" padding="md" className="text-center">
                                <Star className="w-8 h-8 mx-auto mb-2 text-amber-500" />
                                <p className="text-2xl font-extrabold">{advisor.rating}</p>
                                <p className="text-sm text-gray-600">คะแนน</p>
                            </Card>
                            <Card variant="glass" padding="md" className="text-center">
                                <MessageCircle className="w-8 h-8 mx-auto mb-2 text-primary-500" />
                                <p className="text-2xl font-extrabold">{advisor.completedSessions}</p>
                                <p className="text-sm text-gray-600">คำปรึกษา</p>
                            </Card>
                            <Card variant="glass" padding="md" className="text-center">
                                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                                <p className="text-2xl font-extrabold">{advisor.reviewCount}</p>
                                <p className="text-sm text-gray-600">รีวิว</p>
                            </Card>
                        </div>

                        {/* Reviews Section */}
                        <Card variant="elevated" padding="lg">
                            <h2 className="text-2xl font-bold mb-6">รีวิวจากลูกค้า</h2>

                            {reviews.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">ยังไม่มีรีวิว</p>
                            ) : (
                                <div className="space-y-6">
                                    {reviews.map(review => (
                                        <div key={review.id} className="border-b border-gray-200 last:border-0 pb-6 last:pb-0">
                                            <div className="flex items-start gap-4">
                                                <Avatar
                                                    src={review.user.avatar}
                                                    alt={review.user.name}
                                                    size="md"
                                                />
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <h4 className="font-semibold">{review.user.name}</h4>
                                                        <Rating value={review.rating} size="sm" />
                                                    </div>
                                                    <p className="text-gray-700 mb-2">{review.comment}</p>
                                                    <p className="text-sm text-gray-500">
                                                        {new Date(review.createdAt).toLocaleDateString('th-TH', {
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric',
                                                        })}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <Card variant="elevated" padding="lg" className="sticky top-8">
                            <div className="text-center mb-6">
                                <p className="text-gray-600 mb-2">อัตราค่าบริการ</p>
                                <p className="text-4xl font-extrabold text-primary-600 mb-1">
                                    {formatCurrency(advisor.pricePerHour)}
                                </p>
                                <p className="text-gray-600">ต่อชั่วโมง</p>
                            </div>

                            <div className="space-y-3 mb-6">
                                <Button fullWidth size="lg" onClick={handleBooking}>
                                    <Calendar className="w-5 h-5" />
                                    จองคิว
                                </Button>
                                <div className="grid grid-cols-2 gap-3">
                                    <Button
                                        variant="outline"
                                        onClick={toggleFavorite}
                                        className={isFavorite ? 'text-red-500 border-red-500' : ''}
                                    >
                                        <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                                    </Button>
                                    <Button variant="outline" onClick={handleShare}>
                                        <Share2 className="w-5 h-5" />
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-3 text-sm text-gray-600">
                                <div className="flex items-center gap-3">
                                    <Clock className="w-5 h-5 text-primary-500" />
                                    <span>ตอบกลับเฉลี่ย: &lt;1 ชม.</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                    <span>ยืนยันตัวตนแล้ว</span>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
