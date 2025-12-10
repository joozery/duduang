import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { Rating } from '../../components/ui/Rating';
import { Badge } from '../../components/ui/Badge';
import { api } from '../../services/api';
import { getCategoryIcon } from '../../utils/categoryIcons';
import {
    Sparkles,
    Star,
    Clock,
    Shield,
    MessageCircle,
    ChevronRight,
    Calendar,
    Users,
} from 'lucide-react';

export const LandingPage = () => {
    const [categories, setCategories] = useState([]);
    const [featuredAdvisors, setFeaturedAdvisors] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const loadData = async () => {
            const [cats, advisors] = await Promise.all([
                api.getCategories(),
                api.getAdvisors({ sortBy: 'rating', sortOrder: 'desc' }),
            ]);
            setCategories(cats);
            setFeaturedAdvisors(advisors.slice(0, 4));
        };
        loadData();
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            {/* Hero Section */}
            <section className="relative py-24 md:py-32 bg-gradient-to-br from-white to-purple-100 overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(159,122,234,0.08),transparent_50%),radial-gradient(circle_at_80%_80%,rgba(183,148,244,0.08),transparent_50%)] pointer-events-none" />

                <div className="container mx-auto px-6 relative z-10">
                    <div className="grid md:grid-cols-2 gap-16 items-center">
                        <div className="space-y-8">
                            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight">
                                <span className="gradient-text">ค้นหาคำตอบของชีวิตคุณ</span>
                            </h1>
                            <p className="text-xl md:text-2xl text-gray-600 leading-relaxed">
                                ปรึกษาหมอดูและที่ปรึกษาชั้นนำ ผ่านระบบวิดีโอคอลออนไลน์
                                ได้ทุกที่ทุกเวลา
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <Button size="lg" onClick={() => navigate('/advisors')}>
                                    เริ่มต้นใช้งาน
                                    <ChevronRight className="w-5 h-5" />
                                </Button>
                                <Button size="lg" variant="outline" onClick={() => navigate('/register')}>
                                    สมัครสมาชิก
                                </Button>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-8 pt-4">
                                <div className="flex items-center gap-3 text-primary-600">
                                    <Users className="w-6 h-6" />
                                    <div>
                                        <div className="text-2xl font-extrabold text-gray-900">1,250+</div>
                                        <div className="text-sm text-gray-600">ผู้ใช้งาน</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-primary-600">
                                    <Star className="w-6 h-6" />
                                    <div>
                                        <div className="text-2xl font-extrabold text-gray-900">48+</div>
                                        <div className="text-sm text-gray-600">หมอดูมืออาชีพ</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-primary-600">
                                    <MessageCircle className="w-6 h-6" />
                                    <div>
                                        <div className="text-2xl font-extrabold text-gray-900">3,420+</div>
                                        <div className="text-sm text-gray-600">การให้คำปรึกษา</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="hidden md:flex justify-center items-center h-96">
                            <div className="w-80 h-80 glass-card rounded-full flex items-center justify-center shadow-xl shadow-purple-200 animate-float">
                                <Sparkles className="w-32 h-32 text-primary-500 animate-pulse" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-24">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-extrabold mb-4">หมวดหมู่บริการดูดวง</h2>
                        <p className="text-xl text-gray-600">เลือกประเภทการดูดวงที่เหมาะกับคุณ</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        {categories.map(category => (
                            <Card
                                key={category.id}
                                variant="glass"
                                hoverable
                                padding="lg"
                                className="text-center cursor-pointer"
                                onClick={() => navigate(`/advisors?category=${category.id}`)}
                            >
                                <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-br from-primary-500 to-primary-400 rounded-2xl flex items-center justify-center text-white shadow-lg">
                                    {getCategoryIcon(category.icon, 'w-8 h-8')}
                                </div>
                                <h3 className="text-xl font-bold mb-2">{category.nameTh}</h3>
                                <p className="text-gray-600 text-sm">{category.nameEn}</p>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Advisors */}
            <section className="py-24 bg-purple-50/50">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-extrabold mb-4">หมอดูแนะนำ</h2>
                        <p className="text-xl text-gray-600">พบกับหมอดูและที่ปรึกษาชั้นนำของเรา</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {featuredAdvisors.map(advisor => (
                            <Card
                                key={advisor.id}
                                variant="elevated"
                                hoverable
                                padding="lg"
                                className="cursor-pointer"
                                onClick={() => navigate(`/advisor/${advisor.id}`)}
                            >
                                <div className="flex flex-col items-center gap-4 mb-6">
                                    <Avatar src={advisor.avatar} alt={advisor.name} size="xl" />
                                    <Badge variant="success" size="sm">
                                        พร้อมให้บริการ
                                    </Badge>
                                </div>
                                <div className="text-center space-y-3">
                                    <h3 className="text-xl font-bold">{advisor.name}</h3>
                                    <Rating value={advisor.rating} showValue size="sm" />
                                    <p className="text-sm text-gray-600 line-clamp-2">{advisor.bio}</p>
                                    <div className="flex items-center justify-center gap-2 pt-4 mt-4 border-t-2 border-gray-100">
                                        <span className="text-sm text-gray-600">เริ่มต้น</span>
                                        <span className="text-xl font-extrabold text-primary-600">
                                            ฿{advisor.pricePerHour}/ชม.
                                        </span>
                                    </div>
                                </div>
                            </Card>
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

            {/* Features Section */}
            <section className="py-24">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-extrabold mb-4">ทำไมต้องเลือกเรา?</h2>
                        <p className="text-xl text-gray-600">บริการครบวงจร ปลอดภัย และน่าเชื่อถือ</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <Card variant="glass" padding="lg" className="text-center">
                            <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-400 rounded-3xl text-white shadow-lg shadow-purple-300">
                                <Clock className="w-10 h-10" />
                            </div>
                            <h3 className="text-xl font-bold mb-3">พร้อมให้บริการ 24/7</h3>
                            <p className="text-gray-600 leading-relaxed">ปรึกษาได้ทุกที่ทุกเวลา ตามความสะดวกของคุณ</p>
                        </Card>
                        <Card variant="glass" padding="lg" className="text-center">
                            <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-400 rounded-3xl text-white shadow-lg shadow-purple-300">
                                <Shield className="w-10 h-10" />
                            </div>
                            <h3 className="text-xl font-bold mb-3">ปลอดภัยและเป็นส่วนตัว</h3>
                            <p className="text-gray-600 leading-relaxed">ระบบรักษาความปลอดภัยระดับสูง ข้อมูลของคุณปลอดภัย</p>
                        </Card>
                        <Card variant="glass" padding="lg" className="text-center">
                            <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-400 rounded-3xl text-white shadow-lg shadow-purple-300">
                                <Star className="w-10 h-10" />
                            </div>
                            <h3 className="text-xl font-bold mb-3">หมอดูมืออาชีพ</h3>
                            <p className="text-gray-600 leading-relaxed">ผ่านการคัดเลือกและรับรองจากทีมงานของเรา</p>
                        </Card>
                        <Card variant="glass" padding="lg" className="text-center">
                            <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-400 rounded-3xl text-white shadow-lg shadow-purple-300">
                                <Calendar className="w-10 h-10" />
                            </div>
                            <h3 className="text-xl font-bold mb-3">จองคิวล่วงหน้า</h3>
                            <p className="text-gray-600 leading-relaxed">วางแผนการปรึกษาของคุณได้อย่างสะดวก</p>
                        </Card>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 bg-gradient-to-br from-purple-100 to-purple-50">
                <div className="container mx-auto px-6">
                    <Card variant="glass" padding="lg" className="text-center max-w-3xl mx-auto">
                        <h2 className="text-4xl md:text-5xl font-extrabold mb-4">พร้อมเริ่มต้นแล้วหรือยัง?</h2>
                        <p className="text-xl text-gray-600 mb-8">สมัครสมาชิกวันนี้ รับเครดิตฟรี 50 บาท</p>
                        <Button size="lg" onClick={() => navigate('/register')}>
                            สมัครสมาชิกฟรี
                        </Button>
                    </Card>
                </div>
            </section>
        </div>
    );
};
