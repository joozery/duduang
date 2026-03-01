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
    Sparkles
} from 'lucide-react';
import Swal from 'sweetalert2';

export const AdvisorProfilePage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const [advisor, setAdvisor] = useState(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [selectedTab, setSelectedTab] = useState('about');

    // Mock advisor data - Replace with API call
    useEffect(() => {
        const mockAdvisor = {
            id: id,
            name: 'หมอดูแนะนำ',
            displayName: 'อาจารย์สมชาย',
            avatar: null,
            rating: 4.9,
            reviewCount: 156,
            consultationCount: 1250,
            specialties: ['ดูดวงทั่วไป', 'ความรัก', 'การเงิน', 'การงาน'],
            experience: 15,
            price: 299,
            sessionDuration: 30,
            isOnline: true,
            location: 'กรุงเทพมหานคร',
            description: 'ผู้เชี่ยวชาญด้านโหราศาสตร์ไทยและไพ่ทาโรต์ มีประสบการณ์กว่า 15 ปี ให้คำปรึกษาด้วยความเมตตาและความแม่นยำสูง',
            certifications: ['ประกาศนียบัตรโหราศาสตร์ไทย', 'ใบรับรองไพ่ทาโรต์นานาชาติ'],
            availability: {
                monday: true,
                tuesday: true,
                wednesday: true,
                thursday: true,
                friday: true,
                saturday: true,
                sunday: false
            },
            reviews: [
                {
                    id: 1,
                    userName: 'สมหญิง ใจดี',
                    rating: 5,
                    comment: 'ทำนายแม่นมาก ให้คำแนะนำดีมากค่ะ',
                    date: '2024-01-15'
                },
                {
                    id: 2,
                    userName: 'วิชัย รักษ์ดี',
                    rating: 5,
                    comment: 'บริการดีเยี่ยม พูดจาดี ให้กำลังใจ',
                    date: '2024-01-10'
                }
            ]
        };
        setAdvisor(mockAdvisor);
    }, [id]);

    const handleChat = async () => {
        if (!isAuthenticated) {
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
            return;
        }

        // Show confirmation dialog
        const result = await Swal.fire({
            title: 'ยืนยันการแชท',
            html: `
                <div class="text-left">
                    <p class="mb-2">นักพยากรณ์: <strong>${advisor.displayName}</strong></p>
                    <p class="mb-2">ราคา: <strong>${advisor.price} เครดิต</strong></p>
                    <p class="mb-2">ระยะเวลา: <strong>${advisor.sessionDuration} นาที</strong></p>
                    <p class="text-sm text-gray-600 mt-4">เครดิตของคุณ: ${user?.credits || 0} เครดิต</p>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#9333ea',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        });

        if (!result.isConfirmed) return;

        // Show loading
        Swal.fire({
            title: 'กำลังสร้างห้องแชท...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            // Create booking
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com'}/api/bookings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    advisorId: advisor._id,
                    method: 'chat',
                    duration: advisor.sessionDuration || 30,
                    service: 'ดูดวง'
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'ไม่สามารถสร้างการจองได้');
            }

            Swal.close();

            // Navigate to chat with booking ID
            navigate(`/chat/${data.data._id}`);
        } catch (error) {
            console.error('Error creating booking:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.message || 'ไม่สามารถสร้างห้องแชทได้',
                confirmButtonColor: '#9333ea'
            });
        }
    };

    const handleAudioCall = () => {
        if (!isAuthenticated) {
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
            return;
        }

        Swal.fire({
            title: 'ยืนยันการโทร',
            html: `
                <div class="text-left">
                    <p class="mb-2">นักพยากรณ์: <strong>${advisor.displayName}</strong></p>
                    <p class="mb-2">ราคา: <strong>${advisor.price} เครดิต</strong></p>
                    <p class="mb-2">ระยะเวลา: <strong>${advisor.sessionDuration} นาที</strong></p>
                    <p class="text-sm text-gray-600 mt-4">เครดิตของคุณ: ${user?.credits || 0} เครดิต</p>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#9333ea',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                navigate(`/call/${advisor.id}?type=audio`);
            }
        });
    };

    const handleVideoCall = () => {
        if (!isAuthenticated) {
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
            return;
        }

        Swal.fire({
            title: 'ยืนยันการโทร',
            html: `
                <div class="text-left">
                    <p class="mb-2">นักพยากรณ์: <strong>${advisor.displayName}</strong></p>
                    <p class="mb-2">ราคา: <strong>${advisor.price} เครดิต</strong></p>
                    <p class="mb-2">ระยะเวลา: <strong>${advisor.sessionDuration} นาที</strong></p>
                    <p class="text-sm text-gray-600 mt-4">เครดิตของคุณ: ${user?.credits || 0} เครดิต</p>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#9333ea',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                navigate(`/call/${advisor.id}?type=video`);
            }
        });
    };

    const handleFavorite = () => {
        if (!isAuthenticated) {
            Swal.fire({
                icon: 'warning',
                title: 'กรุณาเข้าสู่ระบบ',
                confirmButtonColor: '#9333ea'
            });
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

    if (!advisor) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">กำลังโหลด...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 py-8">
            <div className="max-w-6xl mx-auto px-4">
                {/* Header Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden mb-6">
                    <div className="relative h-32 bg-gradient-to-r from-purple-600 to-pink-600">
                        <div className="absolute inset-0 bg-black/10"></div>
                        {advisor.isOnline && (
                            <div className="absolute top-4 right-4 px-3 py-1 bg-green-500 text-white rounded-full text-xs font-semibold flex items-center gap-1">
                                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                                ออนไลน์
                            </div>
                        )}
                    </div>

                    <div className="px-6 pb-6">
                        <div className="flex flex-col md:flex-row gap-6 -mt-16 relative">
                            {/* Avatar */}
                            <div className="flex-shrink-0">
                                <div className="w-32 h-32 rounded-2xl bg-white p-2 shadow-xl">
                                    <div className="w-full h-full rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-4xl font-bold">
                                        {advisor.displayName.charAt(0)}
                                    </div>
                                </div>
                            </div>

                            {/* Info */}
                            <div className="flex-1 mt-16 md:mt-4">
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-1">{advisor.displayName}</h1>
                                        <div className="flex items-center gap-4 text-sm text-gray-600">
                                            <div className="flex items-center gap-1">
                                                <MapPin className="w-4 h-4" />
                                                {advisor.location}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Award className="w-4 h-4" />
                                                {advisor.experience} ปีประสบการณ์
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleFavorite}
                                            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isFavorite
                                                ? 'bg-red-100 text-red-600'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                }`}
                                        >
                                            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                                        </button>
                                        <button
                                            onClick={handleShare}
                                            className="w-10 h-10 bg-gray-100 text-gray-600 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"
                                        >
                                            <Share2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Stats */}
                                <div className="flex flex-wrap gap-4 mb-4">
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-50 rounded-lg">
                                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                        <span className="text-sm font-bold text-gray-900">{advisor.rating}</span>
                                        <span className="text-xs text-gray-600">({advisor.reviewCount} รีวิว)</span>
                                    </div>
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 rounded-lg">
                                        <Users className="w-4 h-4 text-purple-600" />
                                        <span className="text-sm font-semibold text-gray-900">{advisor.consultationCount}</span>
                                        <span className="text-xs text-gray-600">ครั้ง</span>
                                    </div>
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-lg">
                                        <DollarSign className="w-4 h-4 text-green-600" />
                                        <span className="text-sm font-bold text-gray-900">{advisor.price} เครดิต</span>
                                        <span className="text-xs text-gray-600">/ {advisor.sessionDuration} นาที</span>
                                    </div>
                                </div>

                                {/* Specialties */}
                                <div className="flex flex-wrap gap-2">
                                    {advisor.specialties.map((specialty, index) => (
                                        <span
                                            key={index}
                                            className="px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full text-xs font-semibold"
                                        >
                                            {specialty}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Contact Buttons */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-6 pt-6 border-t border-gray-200">
                            <button
                                onClick={handleChat}
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/30 transition-all"
                            >
                                <MessageCircle className="w-5 h-5" />
                                แชทคำถาม
                            </button>
                            <button
                                onClick={handleAudioCall}
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/30 transition-all"
                            >
                                <Phone className="w-5 h-5" />
                                โทรเสียง
                            </button>
                            <button
                                onClick={handleVideoCall}
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all"
                            >
                                <Video className="w-5 h-5" />
                                วิดีโอคอล
                            </button>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="border-b border-gray-200">
                        <div className="flex">
                            <button
                                onClick={() => setSelectedTab('about')}
                                className={`flex-1 px-6 py-4 text-sm font-semibold transition-colors ${selectedTab === 'about'
                                    ? 'text-purple-600 border-b-2 border-purple-600'
                                    : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                เกี่ยวกับ
                            </button>
                            <button
                                onClick={() => setSelectedTab('reviews')}
                                className={`flex-1 px-6 py-4 text-sm font-semibold transition-colors ${selectedTab === 'reviews'
                                    ? 'text-purple-600 border-b-2 border-purple-600'
                                    : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                รีวิว ({advisor.reviewCount})
                            </button>
                            <button
                                onClick={() => setSelectedTab('schedule')}
                                className={`flex-1 px-6 py-4 text-sm font-semibold transition-colors ${selectedTab === 'schedule'
                                    ? 'text-purple-600 border-b-2 border-purple-600'
                                    : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                ตารางเวลา
                            </button>
                        </div>
                    </div>

                    <div className="p-6">
                        {/* About Tab */}
                        {selectedTab === 'about' && (
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-3">เกี่ยวกับ</h3>
                                    <p className="text-gray-700 leading-relaxed">{advisor.description}</p>
                                </div>

                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-3">ใบรับรอง</h3>
                                    <div className="space-y-2">
                                        {advisor.certifications.map((cert, index) => (
                                            <div key={index} className="flex items-center gap-2 text-gray-700">
                                                <CheckCircle className="w-5 h-5 text-green-600" />
                                                {cert}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Reviews Tab */}
                        {selectedTab === 'reviews' && (
                            <div className="space-y-4">
                                {advisor.reviews.map((review) => (
                                    <div key={review.id} className="p-4 bg-gray-50 rounded-xl">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold">
                                                    {review.userName.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900">{review.userName}</p>
                                                    <p className="text-xs text-gray-500">
                                                        {new Date(review.date).toLocaleDateString('th-TH')}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                {[...Array(review.rating)].map((_, i) => (
                                                    <Star key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-gray-700 text-sm">{review.comment}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Schedule Tab */}
                        {selectedTab === 'schedule' && (
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4">วันที่ให้บริการ</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {Object.entries(advisor.availability).map(([day, available]) => {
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
                                                className={`p-3 rounded-lg text-center ${available
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-gray-100 text-gray-400'
                                                    }`}
                                            >
                                                <p className="text-sm font-semibold">{dayNames[day]}</p>
                                                <p className="text-xs mt-1">
                                                    {available ? 'ให้บริการ' : 'ไม่ให้บริการ'}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
