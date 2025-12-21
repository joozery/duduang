import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    Star,
    MapPin,
    Award,
    Clock,
    MessageCircle,
    Phone,
    Video,
    Heart,
    Share2,
    Calendar,
    DollarSign,
    CheckCircle,
    Users,
    TrendingUp,
    Sparkles,
    ArrowLeft,
    Shield,
    Zap,
    ThumbsUp,
    Eye,
    Gift,
    BadgeCheck,
    Crown,
    MessageSquare,
    Send
} from 'lucide-react';
import Swal from 'sweetalert2';

export const AdvisorDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const [advisor, setAdvisor] = useState(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [selectedTab, setSelectedTab] = useState('about');
    const [isLoading, setIsLoading] = useState(true);
    const [quickQuestion, setQuickQuestion] = useState('');

    // Mock advisor data
    useEffect(() => {
        setTimeout(() => {
            const mockAdvisor = {
                id: id,
                name: 'หมอดูแนะนำ',
                displayName: `อาจารย์สมชาย วงศ์ทอง`,
                title: 'ผู้เชี่ยวชาญด้านโหราศาสตร์ไทย',
                avatar: 'https://via.placeholder.com/200',
                coverImage: 'https://via.placeholder.com/1200x300',
                rating: 4.9,
                reviewCount: 1856,
                consultationCount: 12450,
                responseTime: '< 5 นาที',
                specialties: ['ดูดวงทั่วไป', 'ความรัก', 'การเงิน', 'การงาน', 'สุขภาพ', 'โชคลาภ'],
                experience: 15,
                price: 299,
                sessionDuration: 30,
                isOnline: true,
                isPremium: true,
                isVerified: true,
                location: 'กรุงเทพมหานคร',
                languages: ['ไทย', 'อังกฤษ'],
                description: 'ผู้เชี่ยวชาญด้านโหราศาสตร์ไทยและไพ่ทาโรต์ มีประสบการณ์กว่า 15 ปี ให้คำปรึกษาด้วยความเมตตาและความแม่นยำสูง เชี่ยวชาญในการดูดวงด้านความรัก การเงิน และเส้นทางชีวิต',
                certifications: [
                    'ประกาศนียบัตรโหราศาสตร์ไทย - มหาวิทยาลัยธรรมศาสตร์',
                    'ใบรับรองไพ่ทาโรต์นานาชาติ - International Tarot Association',
                    'วุฒิบัตรนักพยากรณ์มืออาชีพ - สมาคมโหราศาสตร์ไทย'
                ],
                achievements: [
                    { icon: Crown, text: 'นักพยากรณ์ยอดนิยม 2024', color: 'text-yellow-600' },
                    { icon: BadgeCheck, text: 'ยืนยันตัวตนแล้ว', color: 'text-blue-600' },
                    { icon: Shield, text: 'รับประกันความพึงพอใจ', color: 'text-green-600' },
                    { icon: Zap, text: 'ตอบกลับเร็ว', color: 'text-purple-600' }
                ],
                availability: {
                    monday: { available: true, hours: '09:00 - 22:00' },
                    tuesday: { available: true, hours: '09:00 - 22:00' },
                    wednesday: { available: true, hours: '09:00 - 22:00' },
                    thursday: { available: true, hours: '09:00 - 22:00' },
                    friday: { available: true, hours: '09:00 - 22:00' },
                    saturday: { available: true, hours: '10:00 - 20:00' },
                    sunday: { available: false, hours: '-' }
                },
                stats: [
                    { label: 'ความพึงพอใจ', value: '99%', icon: ThumbsUp, color: 'bg-green-50 text-green-600' },
                    { label: 'ลูกค้าประจำ', value: '85%', icon: Users, color: 'bg-blue-50 text-blue-600' },
                    { label: 'ความแม่นยำ', value: '98%', icon: TrendingUp, color: 'bg-purple-50 text-purple-600' },
                    { label: 'ผู้เข้าชม', value: '45.2K', icon: Eye, color: 'bg-orange-50 text-orange-600' }
                ],
                packages: [
                    {
                        id: 1,
                        name: 'แพ็กเกจพื้นฐาน',
                        price: 299,
                        duration: 30,
                        features: ['ดูดวงทั่วไป', 'คำถาม 3 ข้อ', 'รายงานสรุป'],
                        popular: false
                    },
                    {
                        id: 2,
                        name: 'แพ็กเกจยอดนิยม',
                        price: 499,
                        duration: 60,
                        features: ['ดูดวงครบทุกด้าน', 'คำถามไม่จำกัด', 'รายงานสรุปละเอียด', 'คำแนะนำเฉพาะบุคคล'],
                        popular: true
                    },
                    {
                        id: 3,
                        name: 'แพ็กเกจพรีเมียม',
                        price: 899,
                        duration: 90,
                        features: ['ดูดวงครบทุกด้าน', 'คำถามไม่จำกัด', 'รายงานสรุปละเอียด', 'คำแนะนำเฉพาะบุคคล', 'ติดตามผล 7 วัน', 'ของขวัญพิเศษ'],
                        popular: false
                    }
                ],
                reviews: [
                    {
                        id: 1,
                        userName: 'สมหญิง ใจดี',
                        avatar: null,
                        rating: 5,
                        comment: 'ทำนายแม่นมาก ให้คำแนะนำดีมากค่ะ อาจารย์พูดจาดี ให้กำลังใจ แนะนำเลยค่ะ',
                        date: '2024-01-15',
                        helpful: 45
                    },
                    {
                        id: 2,
                        userName: 'วิชัย รักษ์ดี',
                        avatar: null,
                        rating: 5,
                        comment: 'บริการดีเยี่ยม พูดจาดี ให้กำลังใจ ทำนายแม่นมากครับ ประทับใจมาก',
                        date: '2024-01-10',
                        helpful: 32
                    },
                    {
                        id: 3,
                        userName: 'นภา สุขใจ',
                        avatar: null,
                        rating: 5,
                        comment: 'ดูแล้วรู้สึกโล่งใจมาก อาจารย์ให้คำแนะนำดีมากค่ะ จะกลับมาใช้บริการอีกแน่นอน',
                        date: '2024-01-08',
                        helpful: 28
                    }
                ]
            };
            setAdvisor(mockAdvisor);
            setIsLoading(false);
        }, 500);
    }, [id]);

    const handleChat = () => {
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }
        navigate(`/chat/${advisor.id}`);
    };

    const handleCall = (type) => {
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }

        Swal.fire({
            title: `ยืนยันการ${type === 'audio' ? 'โทรเสียง' : 'วิดีโอคอล'}`,
            html: `
                <div class="text-left space-y-3">
                    <div class="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                        <div class="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                            ${advisor.displayName.charAt(0)}
                        </div>
                        <div>
                            <p class="font-bold text-gray-900">${advisor.displayName}</p>
                            <p class="text-sm text-gray-600">${advisor.title}</p>
                        </div>
                    </div>
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="text-gray-600">ราคา:</span>
                            <span class="font-bold text-gray-900">${advisor.price} บาท</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">ระยะเวลา:</span>
                            <span class="font-bold text-gray-900">${advisor.sessionDuration} นาที</span>
                        </div>
                        <div class="flex justify-between border-t pt-2">
                            <span class="text-gray-600">เครดิตของคุณ:</span>
                            <span class="font-bold ${(user?.credits || 0) >= advisor.price ? 'text-green-600' : 'text-red-600'}">${user?.credits || 0} บาท</span>
                        </div>
                    </div>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#9333ea',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-2xl'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                navigate(`/call/${advisor.id}?type=${type}`);
            }
        });
    };

    const showLoginAlert = () => {
        Swal.fire({
            icon: 'warning',
            title: 'กรุณาเข้าสู่ระบบ',
            text: 'คุณต้องเข้าสู่ระบบก่อนใช้งาน',
            confirmButtonColor: '#9333ea',
            showCancelButton: true,
            confirmButtonText: 'เข้าสู่ระบบ',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                navigate('/login');
            }
        });
    };

    const handleFavorite = () => {
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }
        setIsFavorite(!isFavorite);
        Swal.fire({
            icon: 'success',
            title: isFavorite ? 'ลบออกจากรายการโปรด' : 'เพิ่มในรายการโปรด',
            timer: 1500,
            showConfirmButton: false
        });
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: advisor.displayName,
                text: `ดูดวงกับ ${advisor.displayName}`,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            Swal.fire({
                icon: 'success',
                title: 'คัดลอกลิงก์แล้ว',
                timer: 1500,
                showConfirmButton: false
            });
        }
    };

    const handleQuickQuestion = () => {
        if (!quickQuestion.trim()) {
            Swal.fire({
                icon: 'warning',
                title: 'กรุณาใส่คำถาม',
                confirmButtonColor: '#9333ea'
            });
            return;
        }
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }
        Swal.fire({
            icon: 'success',
            title: 'ส่งคำถามสำเร็จ',
            text: 'อาจารย์จะตอบกลับภายใน 5 นาที',
            confirmButtonColor: '#9333ea'
        });
        setQuickQuestion('');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-purple-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">กำลังโหลด...</p>
                </div>
            </div>
        );
    }

    if (!advisor) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-purple-50">
                <div className="text-center bg-white rounded-2xl shadow-lg p-8">
                    <p className="text-gray-600 mb-4">ไม่พบข้อมูลหมอดู</p>
                    <button
                        onClick={() => navigate('/advisors')}
                        className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                        กลับไปหน้ารายการ
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50 to-pink-50">
            {/* Hero Section */}
            <div className="relative bg-gradient-to-r from-purple-900 via-purple-800 to-pink-800 text-white overflow-hidden">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE0YzMuMzEgMCA2IDIuNjkgNiA2cy0yLjY5IDYtNiA2LTYtMi42OS02LTYgMi42OS02IDYtNnpNNiAzNGMzLjMxIDAgNiAyLjY5IDYgNnMtMi42OSA2LTYgNi02LTIuNjktNi02IDIuNjktNiA2LTZ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30"></div>

                <div className="relative max-w-6xl mx-auto px-4 py-8">
                    <button
                        onClick={() => navigate('/advisors')}
                        className="flex items-center gap-2 text-white/90 hover:text-white transition-colors mb-6"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">กลับไปหน้ารายการ</span>
                    </button>

                    <div className="flex flex-col md:flex-row gap-6 items-start">
                        {/* Avatar */}
                        <div className="relative flex-shrink-0">
                            <div className="w-32 h-32 rounded-2xl bg-white p-1.5 shadow-2xl">
                                <div className="w-full h-full rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-5xl font-bold">
                                    {advisor.displayName.charAt(0)}
                                </div>
                            </div>
                            {advisor.isOnline && (
                                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-green-500 text-white rounded-full text-xs font-semibold flex items-center gap-1 shadow-lg">
                                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                                    ออนไลน์
                                </div>
                            )}
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                            <div className="flex items-start gap-3 mb-2">
                                <h1 className="text-3xl font-bold">{advisor.displayName}</h1>
                                {advisor.isPremium && (
                                    <Crown className="w-6 h-6 text-yellow-400 fill-current" />
                                )}
                                {advisor.isVerified && (
                                    <BadgeCheck className="w-6 h-6 text-blue-400 fill-current" />
                                )}
                            </div>
                            <p className="text-purple-200 mb-4">{advisor.title}</p>

                            <div className="flex flex-wrap gap-3 mb-4">
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-lg">
                                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                    <span className="font-bold">{advisor.rating}</span>
                                    <span className="text-sm text-purple-200">({advisor.reviewCount.toLocaleString()} รีวิว)</span>
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-lg">
                                    <Users className="w-4 h-4" />
                                    <span className="font-semibold">{advisor.consultationCount.toLocaleString()}</span>
                                    <span className="text-sm text-purple-200">ครั้ง</span>
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-lg">
                                    <Clock className="w-4 h-4" />
                                    <span className="text-sm">ตอบกลับ {advisor.responseTime}</span>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {advisor.specialties.slice(0, 4).map((specialty, index) => (
                                    <span
                                        key={index}
                                        className="px-3 py-1 bg-white/30 backdrop-blur-sm text-white rounded-full text-xs font-semibold"
                                    >
                                        {specialty}
                                    </span>
                                ))}
                                {advisor.specialties.length > 4 && (
                                    <span className="px-3 py-1 bg-white/30 backdrop-blur-sm text-white rounded-full text-xs font-semibold">
                                        +{advisor.specialties.length - 4} อื่นๆ
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex gap-2">
                            <button
                                onClick={handleFavorite}
                                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all shadow-lg ${isFavorite
                                        ? 'bg-red-500 text-white'
                                        : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30'
                                    }`}
                            >
                                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                            </button>
                            <button
                                onClick={handleShare}
                                className="w-12 h-12 bg-white/20 backdrop-blur-sm text-white rounded-xl flex items-center justify-center hover:bg-white/30 transition-all shadow-lg"
                            >
                                <Share2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Achievements */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {advisor.achievements.map((achievement, index) => {
                                const Icon = achievement.icon;
                                return (
                                    <div key={index} className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 text-center">
                                        <Icon className={`w-6 h-6 mx-auto mb-2 ${achievement.color}`} />
                                        <p className="text-xs font-semibold text-gray-700">{achievement.text}</p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {advisor.stats.map((stat, index) => {
                                const Icon = stat.icon;
                                return (
                                    <div key={index} className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                                        <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                                        <p className="text-xs text-gray-600">{stat.label}</p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Quick Question */}
                        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center gap-2 mb-4">
                                <MessageSquare className="w-5 h-5" />
                                <h3 className="font-bold">ถามคำถามด่วน</h3>
                                <span className="ml-auto text-xs bg-white/20 px-2 py-1 rounded-full">ฟรี!</span>
                            </div>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={quickQuestion}
                                    onChange={(e) => setQuickQuestion(e.target.value)}
                                    placeholder="พิมพ์คำถามของคุณ..."
                                    className="flex-1 px-4 py-3 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 text-white placeholder-white/60 outline-none focus:bg-white/30 transition-all"
                                    onKeyPress={(e) => e.key === 'Enter' && handleQuickQuestion()}
                                />
                                <button
                                    onClick={handleQuickQuestion}
                                    className="px-6 py-3 bg-white text-purple-600 rounded-xl font-semibold hover:bg-purple-50 transition-colors flex items-center gap-2"
                                >
                                    <Send className="w-4 h-4" />
                                    ส่ง
                                </button>
                            </div>
                            <p className="text-xs text-purple-200 mt-2">อาจารย์จะตอบกลับภายใน {advisor.responseTime}</p>
                        </div>

                        {/* Tabs */}
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                            <div className="border-b border-gray-200">
                                <div className="flex">
                                    {['about', 'packages', 'reviews', 'schedule'].map((tab) => {
                                        const labels = {
                                            about: 'เกี่ยวกับ',
                                            packages: 'แพ็กเกจ',
                                            reviews: `รีวิว (${advisor.reviewCount})`,
                                            schedule: 'ตารางเวลา'
                                        };
                                        return (
                                            <button
                                                key={tab}
                                                onClick={() => setSelectedTab(tab)}
                                                className={`flex-1 px-4 py-4 text-sm font-semibold transition-colors ${selectedTab === tab
                                                        ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                                    }`}
                                            >
                                                {labels[tab]}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="p-6">
                                {/* About Tab */}
                                {selectedTab === 'about' && (
                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                                                <Sparkles className="w-5 h-5 text-purple-600" />
                                                เกี่ยวกับอาจารย์
                                            </h3>
                                            <p className="text-gray-700 leading-relaxed">{advisor.description}</p>
                                        </div>

                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                                                <Award className="w-5 h-5 text-purple-600" />
                                                ใบรับรองและคุณวุฒิ
                                            </h3>
                                            <div className="space-y-3">
                                                {advisor.certifications.map((cert, index) => (
                                                    <div key={index} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                                        <span className="text-gray-700 text-sm">{cert}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900 mb-3">ความเชี่ยวชาญ</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {advisor.specialties.map((specialty, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-lg text-sm font-semibold"
                                                    >
                                                        {specialty}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div className="p-4 bg-gray-50 rounded-lg">
                                                <p className="text-sm text-gray-600 mb-1">ประสบการณ์</p>
                                                <p className="text-lg font-bold text-gray-900">{advisor.experience} ปี</p>
                                            </div>
                                            <div className="p-4 bg-gray-50 rounded-lg">
                                                <p className="text-sm text-gray-600 mb-1">ภาษาที่ใช้</p>
                                                <p className="text-lg font-bold text-gray-900">{advisor.languages.join(', ')}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Packages Tab */}
                                {selectedTab === 'packages' && (
                                    <div className="space-y-4">
                                        {advisor.packages.map((pkg) => (
                                            <div
                                                key={pkg.id}
                                                className={`relative p-6 rounded-xl border-2 transition-all ${pkg.popular
                                                        ? 'border-purple-600 bg-gradient-to-br from-purple-50 to-pink-50 shadow-lg'
                                                        : 'border-gray-200 bg-white hover:border-purple-300'
                                                    }`}
                                            >
                                                {pkg.popular && (
                                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full text-xs font-bold shadow-lg">
                                                        ⭐ ยอดนิยม
                                                    </div>
                                                )}
                                                <div className="flex items-start justify-between mb-4">
                                                    <div>
                                                        <h4 className="text-xl font-bold text-gray-900 mb-1">{pkg.name}</h4>
                                                        <p className="text-sm text-gray-600">{pkg.duration} นาที</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-3xl font-bold text-purple-600">{pkg.price}</p>
                                                        <p className="text-sm text-gray-600">บาท</p>
                                                    </div>
                                                </div>
                                                <div className="space-y-2 mb-4">
                                                    {pkg.features.map((feature, index) => (
                                                        <div key={index} className="flex items-center gap-2">
                                                            <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                                                            <span className="text-sm text-gray-700">{feature}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                                <button
                                                    onClick={() => handleCall('video')}
                                                    className={`w-full py-3 rounded-lg font-semibold transition-all ${pkg.popular
                                                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg hover:shadow-purple-500/30'
                                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    เลือกแพ็กเกจนี้
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Reviews Tab */}
                                {selectedTab === 'reviews' && (
                                    <div className="space-y-4">
                                        {advisor.reviews.map((review) => (
                                            <div key={review.id} className="p-5 bg-gray-50 rounded-xl border border-gray-200">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold">
                                                            {review.userName.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900">{review.userName}</p>
                                                            <p className="text-xs text-gray-500">
                                                                {new Date(review.date).toLocaleDateString('th-TH', {
                                                                    year: 'numeric',
                                                                    month: 'long',
                                                                    day: 'numeric'
                                                                })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        {[...Array(review.rating)].map((_, i) => (
                                                            <Star key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                                                        ))}
                                                    </div>
                                                </div>
                                                <p className="text-gray-700 mb-3 leading-relaxed">{review.comment}</p>
                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                    <ThumbsUp className="w-4 h-4" />
                                                    <span>มีประโยชน์ ({review.helpful})</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Schedule Tab */}
                                {selectedTab === 'schedule' && (
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 mb-4">ตารางเวลาให้บริการ</h3>
                                        <div className="space-y-3">
                                            {Object.entries(advisor.availability).map(([day, schedule]) => {
                                                const dayNames = {
                                                    monday: 'จันทร์',
                                                    tuesday: 'อังคาร',
                                                    wednesday: 'พุธ',
                                                    thursday: 'พฤหัสบดี',
                                                    friday: 'ศุกร์',
                                                    saturday: 'เสาร์',
                                                    sunday: 'อาทิตย์'
                                                };
                                                return (
                                                    <div
                                                        key={day}
                                                        className={`flex items-center justify-between p-4 rounded-lg ${schedule.available
                                                                ? 'bg-green-50 border border-green-200'
                                                                : 'bg-gray-50 border border-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-3 h-3 rounded-full ${schedule.available ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                                                            <span className="font-semibold text-gray-900">{dayNames[day]}</span>
                                                        </div>
                                                        <span className={`text-sm font-medium ${schedule.available ? 'text-green-700' : 'text-gray-500'}`}>
                                                            {schedule.hours}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-4 space-y-4">
                            {/* Contact Card */}
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                                <div className="text-center mb-6">
                                    <p className="text-sm text-gray-600 mb-2">เริ่มต้นเพียง</p>
                                    <div className="flex items-baseline justify-center gap-1">
                                        <p className="text-4xl font-bold text-purple-600">{advisor.price}</p>
                                        <p className="text-gray-600">บาท</p>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">/ {advisor.sessionDuration} นาที</p>
                                </div>

                                <div className="space-y-3">
                                    <button
                                        onClick={() => handleCall('video')}
                                        className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center justify-center gap-2"
                                    >
                                        <Video className="w-5 h-5" />
                                        วิดีโอคอล
                                    </button>
                                    <button
                                        onClick={() => handleCall('audio')}
                                        className="w-full py-3.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/30 transition-all flex items-center justify-center gap-2"
                                    >
                                        <Phone className="w-5 h-5" />
                                        โทรเสียง
                                    </button>
                                    <button
                                        onClick={handleChat}
                                        className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-2"
                                    >
                                        <MessageCircle className="w-5 h-5" />
                                        แชทคำถาม
                                    </button>
                                </div>

                                <div className="mt-6 pt-6 border-t border-gray-200 space-y-3 text-sm">
                                    <div className="flex items-center gap-3 text-gray-700">
                                        <Shield className="w-5 h-5 text-green-600" />
                                        <span>รับประกันความพึงพอใจ 100%</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-gray-700">
                                        <Zap className="w-5 h-5 text-purple-600" />
                                        <span>ตอบกลับเร็ว {advisor.responseTime}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-gray-700">
                                        <CheckCircle className="w-5 h-5 text-blue-600" />
                                        <span>ยืนยันตัวตนแล้ว</span>
                                    </div>
                                </div>
                            </div>

                            {/* Promo Card */}
                            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-6 text-white shadow-lg">
                                <div className="flex items-center gap-2 mb-3">
                                    <Gift className="w-6 h-6" />
                                    <h3 className="font-bold text-lg">โปรโมชั่นพิเศษ!</h3>
                                </div>
                                <p className="text-sm mb-4 text-yellow-50">
                                    ลูกค้าใหม่รับส่วนลด 20% สำหรับการใช้บริการครั้งแรก
                                </p>
                                <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
                                    <p className="text-xs mb-1">รหัสโปรโมชั่น</p>
                                    <p className="text-xl font-bold tracking-wider">WELCOME20</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
