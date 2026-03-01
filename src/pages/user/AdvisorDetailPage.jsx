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
    Send,
    ChevronRight,
    X,
    Coins,
    LayoutDashboard
} from 'lucide-react';
import Swal from 'sweetalert2';
import axiosInstance from '../../services/axios';

export const AdvisorDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated, refreshUser } = useAuth();
    const [advisor, setAdvisor] = useState(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [selectedTab, setSelectedTab] = useState('about');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const [canReview, setCanReview] = useState(false);
    const [availableBookings, setAvailableBookings] = useState([]);
    const [selectedBookingId, setSelectedBookingId] = useState('');
    const [showServicePopup, setShowServicePopup] = useState(false);
    const [selectedService, setSelectedService] = useState(null);
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    // Fetch advisor data from API
    useEffect(() => {
        if (id) {
            fetchAdvisor();
            fetchReviews();
            if (isAuthenticated && user?._id) {
                checkCanReview();
                checkFavoriteStatus();
            }
        }
    }, [id, isAuthenticated, user?._id]);

    const fetchReviews = async () => {
        try {
            const response = await axiosInstance.get(`/reviews?advisorId=${id}`);
            if (response.data.success) {
                setReviews(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching reviews:', error);
        }
    };

    const checkCanReview = async () => {
        if (!isAuthenticated || !user?._id || !id || user?.role === 'advisor') {
            setCanReview(false);
            setAvailableBookings([]);
            return;
        }

        try {
            const response = await axiosInstance.get(`/reviews/check?advisorId=${id}`);
            if (response.data.success) {
                setCanReview(response.data.canReview);
                setAvailableBookings(response.data.availableBookings || []);
                if (response.data.availableBookings?.length > 0) {
                    setSelectedBookingId(response.data.availableBookings[0]._id);
                }
            }
        } catch (error) {
            // Silently handle error - user just can't review
            setCanReview(false);
            setAvailableBookings([]);
        }
    };

    const checkFavoriteStatus = async () => {
        if (!isAuthenticated) {
            console.log('🔍 [Fav Check] Not authenticated, skipping');
            return;
        }
        console.log('🔍 [Fav Check] Checking status for advisor:', id);
        try {
            // Use new dedicated endpoint for checking status
            const response = await axiosInstance.get(`/users/favorites/check/${id}?t=${Date.now()}`);

            if (response.data.success) {
                const isFav = response.data.isFavorite;
                console.log('❤️ [Fav Check] API Result:', { advisorId: id, isFav });
                setIsFavorite(isFav);
            }
        } catch (error) {
            console.error('Error checking favorite status:', error);
        }
    };

    const handleSubmitReview = async () => {
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }



        if (!reviewComment.trim()) {
            Swal.fire({
                icon: 'warning',
                title: 'กรุณาใส่ความคิดเห็น',
                text: 'กรุณาเขียนรีวิวของคุณ',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        try {
            setIsSubmittingReview(true);

            // Use selected booking or create a temp one for testing
            const bookingIdToSend = selectedBookingId || `temp_booking_${Date.now()}`;

            const response = await axiosInstance.post('/reviews', {
                advisorId: advisor._id || advisor.id,
                bookingId: bookingIdToSend,
                rating: reviewRating,
                comment: reviewComment
            });

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'ส่งรีวิวสำเร็จ!',
                    text: 'ขอบคุณสำหรับรีวิวของคุณ',
                    confirmButtonColor: '#9333ea',
                    timer: 2000
                });
                setReviewComment('');
                setReviewRating(5);
                setShowReviewForm(false);
                setSelectedBookingId('');
                fetchReviews();
                fetchAdvisor(); // Refresh advisor data to update review count
                checkCanReview(); // Refresh eligibility
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || 'ไม่สามารถส่งรีวิวได้',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setIsSubmittingReview(false);
        }
    };

    const fetchAdvisor = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const response = await axiosInstance.get(`/advisors/${id}`);

            if (response.data.success) {
                const advisorData = response.data.data;

                // Map availability from array to object format
                const availabilityMap = {};
                const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                advisorData.availability?.forEach((avail, index) => {
                    const dayName = avail.day || dayNames[index];
                    availabilityMap[dayName] = {
                        available: true,
                        hours: avail.slots && avail.slots.length > 0
                            ? `${avail.slots[0]?.startTime || '09:00'} - ${avail.slots[avail.slots.length - 1]?.endTime || '22:00'}`
                            : '09:00 - 22:00'
                    };
                });

                // Fill missing days
                dayNames.forEach(day => {
                    if (!availabilityMap[day]) {
                        availabilityMap[day] = { available: false, hours: '-' };
                    }
                });

                // Create packages from price
                const basePrice = advisorData.pricePerSession || 299;
                const packages = [
                    {
                        id: 1,
                        name: 'แพ็กเกจพื้นฐาน',
                        price: basePrice,
                        duration: 30,
                        features: ['ดูดวงทั่วไป', 'คำถาม 3 ข้อ', 'รายงานสรุป'],
                        popular: false
                    },
                    {
                        id: 2,
                        name: 'แพ็กเกจยอดนิยม',
                        price: Math.round(basePrice * 1.67),
                        duration: 60,
                        features: ['ดูดวงครบทุกด้าน', 'คำถามไม่จำกัด', 'รายงานสรุปละเอียด', 'คำแนะนำเฉพาะบุคคล'],
                        popular: true
                    },
                    {
                        id: 3,
                        name: 'แพ็กเกจพรีเมียม',
                        price: Math.round(basePrice * 3),
                        duration: 90,
                        features: ['ดูดวงครบทุกด้าน', 'คำถามไม่จำกัด', 'รายงานสรุปละเอียด', 'คำแนะนำเฉพาะบุคคล', 'ติดตามผล 7 วัน', 'ของขวัญพิเศษ'],
                        popular: false
                    }
                ];

                const mappedAdvisor = {
                    id: advisorData._id,
                    _id: advisorData._id,
                    name: advisorData.displayName || advisorData.user?.name || 'ไม่มีชื่อ',
                    displayName: advisorData.displayName || advisorData.user?.name || 'ไม่มีชื่อ',
                    title: advisorData.rank || 'หมอใหม่ไฟแรง',
                    avatar: advisorData.user?.avatar || null,
                    coverImage: advisorData.coverImageUrl || null,
                    rating: advisorData.rating || 0,
                    reviewCount: advisorData.totalReviews || 0,
                    consultationCount: advisorData.totalSessions || 0,
                    responseTime: '< 5 นาที',
                    specialties: advisorData.specialties || [],
                    experience: advisorData.experience || 0,
                    price: advisorData.pricePerSession || 299,
                    pricePerSession: advisorData.pricePerSession || 299,
                    videoPrice: advisorData.videoPrice || 0,
                    phonePrice: advisorData.phonePrice || 0,
                    sessionDuration: advisorData.sessionDuration || 30,
                    // Category 2: Trial
                    enableTrial: advisorData.enableTrial || false,
                    trialPrice: advisorData.trialPrice || 0,
                    // Category 3: Quick Questions
                    quickQuestionPrice: advisorData.quickQuestionPrice || 0,
                    // Category 4: Other Services
                    enableOtherService: advisorData.enableOtherService || false,
                    otherServicePrice: advisorData.otherServicePrice || 0,
                    otherServicePrices: advisorData.otherServicePrices || [],
                    isOnline: advisorData.isOnline || false,
                    isPremium: advisorData.isHot || false,
                    isVerified: advisorData.isVerified || false,
                    location: advisorData.user?.phone ? 'กรุงเทพมหานคร' : '',
                    contactMethods: advisorData.contactMethods || {
                        chat: true,
                        phone: false,
                        video: false
                    },
                    rank: advisorData.rank || 'หมอใหม่ไฟแรง',
                    trialSession: advisorData.trialSession || false,
                    trialSessionPrice: advisorData.trialSessionPrice || 0,
                    languages: ['ไทย'],
                    fortuneTellingRules: advisorData.fortuneTellingRules,
                    description: advisorData.description || 'ผู้เชี่ยวชาญด้านโหราศาสตร์และไพ่ทาโรต์ ให้คำปรึกษาด้วยความเมตตาและความแม่นยำสูง',
                    certifications: advisorData.certificateUrl ? [
                        'ใบรับรองการยืนยันตัวตน',
                        'ผ่านการตรวจสอบจากระบบ'
                    ] : [],
                    achievements: [
                        ...(advisorData.isVerified ? [{ icon: BadgeCheck, text: 'ยืนยันตัวตนแล้ว', color: 'text-blue-600' }] : []),
                        ...(advisorData.isHot ? [{ icon: Crown, text: 'นักพยากรณ์ยอดนิยม', color: 'text-yellow-600' }] : []),
                        { icon: Shield, text: 'รับประกันความพึงพอใจ', color: 'text-green-600' },
                        { icon: Zap, text: 'ตอบกลับเร็ว', color: 'text-purple-600' }
                    ],
                    availability: availabilityMap,
                    stats: [
                        { label: 'ความพึงพอใจ', value: `${Math.round((advisorData.rating || 0) * 20)}%`, icon: ThumbsUp, color: 'bg-green-50 text-green-600' },
                        { label: 'ลูกค้าประจำ', value: `${Math.round((advisorData.totalSessions || 0) / 10)}%`, icon: Users, color: 'bg-blue-50 text-blue-600' },
                        { label: 'ความแม่นยำ', value: `${Math.round((advisorData.rating || 0) * 19.6)}%`, icon: TrendingUp, color: 'bg-purple-50 text-purple-600' },
                        { label: 'ผู้เข้าชม', value: `${((advisorData.totalSessions || 0) * 3.6).toFixed(1)}K`, icon: Eye, color: 'bg-orange-50 text-orange-600' }
                    ],
                    packages: packages,
                    reviews: [] // Will be fetched separately if needed
                };

                setAdvisor(mappedAdvisor);
            } else {
                setError('ไม่พบข้อมูลหมอดู');
            }
        } catch (err) {
            console.error('Error fetching advisor:', err);
            setError(err.response?.data?.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
        } finally {
            setIsLoading(false);
        }
    };

    const showServicePopupHandler = (serviceType) => {
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }

        // Get prices from advisor data
        const sessionPrice = advisor.pricePerSession || 249;
        const quickPrice = advisor.quickQuestionPrice || 49;
        const trialPrice = advisor.trialPrice || advisor.trialSessionPrice || Math.round(sessionPrice * 0.6);
        const otherPrice = advisor.otherServicePrice || advisor.pricePerSession || 299;

        let serviceData = {};
        switch (serviceType) {
            case 'chat':
                serviceData = {
                    type: 'chat',
                    title: 'แชทคำถาม',
                    icon: MessageCircle,
                    color: 'from-blue-500 to-cyan-500',
                    options: [
                        { name: `ดูดวงสด (${advisor.sessionDuration || 30} นาที)`, price: sessionPrice, duration: advisor.sessionDuration || 30, icon: MessageCircle },
                        { name: 'ทดลองดูดวง/โทรสด (10 นาที)', price: trialPrice, duration: 10, icon: Phone },
                        { name: '1 คำถาม (แชท)', price: quickPrice, duration: null, icon: MessageCircle }
                    ]
                };
                break;
            case 'video':
                serviceData = {
                    type: 'video',
                    title: 'วิดีโอคอล',
                    icon: Video,
                    color: 'from-blue-500 to-cyan-500',
                    options: [
                        { name: `ดูดวงสด (${advisor.sessionDuration || 30} นาที)`, price: sessionPrice, duration: advisor.sessionDuration || 30, icon: Video },
                        { name: 'ทดลองดูดวง/โทรสด (10 นาที)', price: trialPrice, duration: 10, icon: Phone },
                        { name: '1 คำถาม (แชท)', price: quickPrice, duration: null, icon: MessageCircle }
                    ]
                };
                break;
            case 'audio':
                serviceData = {
                    type: 'audio',
                    title: 'โทรเสียง',
                    icon: Phone,
                    color: 'from-blue-500 to-cyan-500',
                    options: [
                        { name: `ดูดวงสด (${advisor.sessionDuration || 30} นาที)`, price: sessionPrice, duration: advisor.sessionDuration || 30, icon: Phone },
                        { name: 'ทดลองดูดวง/โทรสด (10 นาที)', price: trialPrice, duration: 10, icon: Phone },
                        { name: '1 คำถาม (แชท)', price: quickPrice, duration: null, icon: MessageCircle }
                    ]
                };
                break;
            case 'trial':
                {
                    const otherPrices = advisor.otherServicePrices || [];
                    const options = otherPrices.length > 0
                        ? otherPrices.map(p => ({ name: p.specialty, price: p.price, duration: null }))
                        : [{ name: 'ดูฤกษ์,วางฤกษ์,เบอร์มงคล ,อื่นๆ', price: otherPrice, duration: null, note: '(ราคาขึ้นอยู่กับหมอดู)' }];

                    serviceData = {
                        type: 'trial',
                        title: 'ดูฤกษ์,วางฤกษ์,เบอร์มงคล ,อื่นๆ',
                        icon: Sparkles,
                        color: 'from-blue-500 to-cyan-500',
                        options: options
                    };
                }
                break;
            default:
                return;
        }

        setSelectedService(serviceData);
        setShowServicePopup(true);
    };

    const handleServiceSelect = async (option) => {
        setShowServicePopup(false);

        if (!selectedService) return;

        // For trial service
        if (selectedService.type === 'trial') {
            handleTrialSession();
            return;
        }

        // For chat service
        if (selectedService.type === 'chat') {
            if (option.duration === null) {
                // Quick question
                handleChat(option);
            } else {
                // Regular chat session
                handleChat(option);
            }
            return;
        }

        // For video/audio calls
        if (selectedService.type === 'video' || selectedService.type === 'audio') {
            if (option.duration === null) {
                // Quick question via chat
                handleChat(option);
            } else {
                // Regular call
                handleCall(selectedService.type);
            }
        }
    };

    const handleChat = async (option) => {
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }

        // If this is a quick question (duration is null), show confirmation popup
        if (option?.duration === null) {
            const price = option?.price || advisor.quickQuestionPrice || 0;


            // Show confirmation popup
            Swal.fire({
                title: 'ยืนยันการถามคำถาม',
                html: `
                    <div class="text-left space-y-3">
                        <div class="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                            <div class="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                ${advisor.displayName.charAt(0)}
                            </div>
                            <div>
                                <p class="font-bold text-gray-900">${advisor.displayName}</p>
                                <p class="text-sm text-gray-600">${advisor.title || 'หมอดู'}</p>
                            </div>
                        </div>

                        <div class="space-y-2">
                            <div class="flex justify-between">
                                <span class="text-gray-600">บริการ:</span>
                                <span class="font-bold text-gray-900">${option?.name || '1 คำถาม (แชท)'}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">ราคา:</span>
                                <span class="font-bold text-gray-900">0 เครดิต</span>
                            </div>
                            <p class="text-[10px] text-purple-600 bg-purple-50 p-1 rounded">
                                *หักเครดิต (${price} เครดิต/คำถาม) เมื่อคุณกด "ส่งคำถาม" ในห้องแชท
                            </p>
                            <div class="flex justify-between border-t pt-2">
                                <span class="text-gray-600">เครดิตของคุณ:</span>
                                <span class="font-bold text-green-600">${user?.credits || 0} เครดิต</span>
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
                },
                showLoaderOnConfirm: true,
                preConfirm: async () => {
                    try {
                        // Create booking
                        const response = await axiosInstance.post('/bookings', {
                            advisorId: advisor._id || advisor.id,
                            method: 'chat',
                            duration: option?.duration || advisor.sessionDuration || 30,
                            service: option?.name || 'ดูดวง'
                        });

                        if (response.data.success) {
                            return response.data.data;
                        } else {
                            throw new Error(response.data.message || 'ไม่สามารถสร้างการจองได้');
                        }
                    } catch (error) {
                        Swal.showValidationMessage(
                            error.response?.data?.message || error.message || 'เกิดข้อผิดพลาด'
                        );
                    }
                }
            }).then((result) => {
                if (result.isConfirmed && result.value) {
                    const booking = result.value;
                    // Navigate to chat with booking ID
                    navigate(`/chat/${booking._id}`);
                }
            });
            return;
        }

        // For regular chat sessions (not quick questions), proceed as before
        try {
            Swal.fire({
                title: 'กำลังตรวจสอบ...',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            // Check if there's an existing active chat booking
            const bookingsResponse = await axiosInstance.get('/bookings');
            if (bookingsResponse.data.success) {
                const advisorId = String(advisor._id || advisor.id);

                // Find existing booking for this advisor
                const existingBooking = bookingsResponse.data.data.find(
                    (booking) => {
                        if (!booking.advisor || booking.method !== 'chat') {
                            return false;
                        }
                        // Handle both populated object and direct ID
                        const bookingAdvisorId = booking.advisor._id
                            ? String(booking.advisor._id)
                            : String(booking.advisor);
                        // Only use existing booking if status is in-progress
                        return bookingAdvisorId === advisorId &&
                            booking.status === 'in-progress';
                    }
                );

                // If found, check if it has a closed quick question
                if (existingBooking) {
                    try {
                        // Check if this booking has a quick question
                        const qqResponse = await axiosInstance.get(`/quick-questions/booking/${existingBooking._id}`);
                        if (qqResponse.data.success && qqResponse.data.data) {
                            const quickQuestion = qqResponse.data.data;
                            // If quick question is closed, create new booking instead
                            if (quickQuestion.status === 'closed') {
                                console.log('🔄 [AdvisorDetailPage] Quick question is closed, creating new booking...');
                                // Don't use existing booking, create new one below
                            } else {
                                // Quick question is active, use existing booking
                                Swal.close();
                                navigate(`/chat/${existingBooking._id}`);
                                return;
                            }
                        } else {
                            // No quick question, use existing booking
                            Swal.close();
                            navigate(`/chat/${existingBooking._id}`);
                            return;
                        }
                    } catch (error) {
                        // If error checking quick question (e.g., 404), use existing booking
                        if (error.response?.status === 404) {
                            Swal.close();
                            navigate(`/chat/${existingBooking._id}`);
                            return;
                        }
                        // Other errors, continue to create new booking
                        console.error('Error checking quick question:', error);
                    }
                }
            }

            // No existing booking, create new one
            Swal.update({
                title: 'กำลังสร้างห้องแชท...'
            });

            const response = await axiosInstance.post('/bookings', {
                advisorId: advisor._id || advisor.id,
                method: 'chat',
                duration: option?.duration || advisor.sessionDuration || 30,
                service: option?.name || 'ดูดวง'
            });

            if (response.data.success) {
                Swal.close();
                // Navigate to chat with booking ID
                navigate(`/chat/${response.data.data._id}`);
            } else {
                throw new Error(response.data.message || 'ไม่สามารถสร้างการจองได้');
            }
        } catch (error) {
            console.error('Error handling chat:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || error.message || 'ไม่สามารถสร้างห้องแชทได้',
                confirmButtonColor: '#9333ea'
            });
        }
    };
    const handleAppointmentChat = async () => {
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }

        try {
            Swal.fire({
                title: 'กำลังเปิดห้องแชท...',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            // Always create a new booking for appointment discussion
            const response = await axiosInstance.post('/bookings', {
                advisorId: advisor._id || advisor.id,
                method: 'chat',
                duration: 30,
                service: 'นัดดูดวง/สอบถาม'
            });

            if (response.data.success) {
                Swal.close();
                // Navigate to chat with booking ID
                navigate(`/chat/${response.data.data._id}`);
            } else {
                throw new Error(response.data.message || 'ไม่สามารถสร้างการจองได้');
            }
        } catch (error) {
            console.error('Error handling appointment chat:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || error.message || 'ไม่สามารถเปิดห้องแชทได้',
                confirmButtonColor: '#9333ea'
            });
        }
    };

    const handleCall = async (type) => {
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }

        // Get correct price based on type
        const price = type === 'video'
            ? (advisor.videoPrice || advisor.price || 249)
            : type === 'audio'
                ? (advisor.phonePrice || advisor.price || 199)
                : type === 'trial'
                    ? (advisor.trialPrice || 129)
                    : (advisor.price || 249);

        // Check credits
        if ((user?.credits || 0) < price) {
            Swal.fire({
                icon: 'warning',
                title: 'เครดิตไม่เพียงพอ',
                text: `คุณมีเครดิต ${user?.credits || 0} เครดิต แต่ต้องการ ${price} เครดิต`,
                confirmButtonColor: '#9333ea',
                showCancelButton: true,
                confirmButtonText: 'เติมเครดิต',
                cancelButtonText: 'ยกเลิก'
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate('/credits');
                }
            });
            return;
        }

        Swal.fire({
            title: `ยืนยันการ${type === 'trial' ? 'ทดลองดูดวง/โทรสด' : (type === 'audio' ? 'โทรเสียง' : 'วิดีโอคอล')}`,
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
                            <span class="font-bold text-gray-900">${price} เครดิต</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">ระยะเวลา:</span>
                            <span class="font-bold text-gray-900">${type === 'trial' ? '10' : advisor.sessionDuration} นาที</span>
                        </div>
                        <div class="flex justify-between border-t pt-2">
                            <span class="text-gray-600">เครดิตของคุณ:</span>
                            <span class="font-bold text-green-600">${user?.credits || 0} เครดิต</span>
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
            },
            showLoaderOnConfirm: true,
            preConfirm: async () => {
                try {
                    // Create booking
                    const response = await axiosInstance.post('/bookings', {
                        advisorId: advisor._id || advisor.id,
                        method: type === 'trial' ? 'phone' : (type === 'audio' ? 'phone' : 'video'),
                        duration: type === 'trial' ? 10 : (advisor.sessionDuration || 30),
                        service: type === 'trial' ? 'ทดลองดูดวง/โทรสด' : 'ดูดวง'
                    });

                    if (response.data.success) {
                        return response.data.data;
                    } else {
                        throw new Error(response.data.message || 'ไม่สามารถสร้างการจองได้');
                    }
                } catch (error) {
                    Swal.showValidationMessage(
                        error.response?.data?.message || error.message || 'เกิดข้อผิดพลาด'
                    );
                }
            }
        }).then((result) => {
            if (result.isConfirmed && result.value) {
                const booking = result.value;
                refreshUser(); // อัปเดตเครดิตที่ถูกหักใน UI
                navigate(`/call/${booking._id}?type=${type}`);
            }
        });
    };

    const handleCallWithOptions = async (type, option) => {
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }

        const price = option?.price || advisor.price;
        const duration = option?.duration || advisor.sessionDuration || 30;
        const serviceName = option?.name || 'ดูดวง';

        // Check credits
        if ((user?.credits || 0) < price) {
            Swal.fire({
                icon: 'warning',
                title: 'เครดิตไม่เพียงพอ',
                text: `คุณมีเครดิต ${user?.credits || 0} เครดิต แต่ต้องการ ${price} เครดิต`,
                confirmButtonColor: '#9333ea',
                showCancelButton: true,
                confirmButtonText: 'เติมเครดิต',
                cancelButtonText: 'ยกเลิก'
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate('/credits');
                }
            });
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
                            <span class="text-gray-600">บริการ:</span>
                            <span class="font-bold text-gray-900">${serviceName}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">ราคา:</span>
                            <span class="font-bold text-gray-900">${price} เครดิต</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">ระยะเวลา:</span>
                            <span class="font-bold text-gray-900">${duration} นาที</span>
                        </div>
                        <div class="flex justify-between border-t pt-2">
                            <span class="text-gray-600">เครดิตของคุณ:</span>
                            <span class="font-bold text-green-600">${user?.credits || 0} เครดิต</span>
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
            },
            showLoaderOnConfirm: true,
            preConfirm: async () => {
                try {
                    // Create booking
                    const response = await axiosInstance.post('/bookings', {
                        advisorId: advisor._id || advisor.id,
                        method: type === 'audio' ? 'phone' : 'video',
                        duration: duration,
                        service: serviceName
                    });

                    if (response.data.success) {
                        return response.data.data;
                    } else {
                        throw new Error(response.data.message || 'ไม่สามารถสร้างการจองได้');
                    }
                } catch (error) {
                    Swal.showValidationMessage(
                        error.response?.data?.message || error.message || 'เกิดข้อผิดพลาด'
                    );
                }
            }
        }).then((result) => {
            if (result.isConfirmed && result.value) {
                const booking = result.value;
                refreshUser(); // อัปเดตเครดิตที่ถูกหักใน UI
                navigate(`/call/${booking._id}?type=${type}`);
            }
        });
    };


    const handleTrialSession = async () => {
        console.log('🔮 [handleTrialSession] Starting...', { advisor, user });

        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }

        // Initial price (defaults to first selected specialty or general otherServicePrice)
        const getSpecPrice = (specName) => {
            const specObj = advisor.otherServicePrices?.find(p => p.specialty === specName);
            return specObj ? specObj.price : (advisor.otherServicePrice || advisor.pricePerSession || 299);
        };

        let currentSpecialty = advisor.specialties?.[0] || '';
        let initialPrice = getSpecPrice(currentSpecialty);

        console.log('🔮 [handleTrialSession] Showing confirmation dialog...');

        // Generate radio buttons HTML for specialties
        const specialtiesHtml = (advisor.specialties || []).map((topic, index) => {
            const id = `specialty-${index}`;
            const price = getSpecPrice(topic);
            return `
                <div class="flex items-start gap-2 py-1 justify-between pr-2">
                    <div class="flex items-start gap-2">
                        <input type="radio" id="${id}" name="specialty-radio" value="${topic}" data-price="${price}" class="mt-1 w-4 h-4 text-purple-600 border-gray-300 rounded-full focus:ring-purple-500 cursor-pointer specialty-radio" ${index === 0 ? 'checked' : ''}>
                        <label for="${id}" class="text-sm text-gray-700 cursor-pointer select-none">${topic}</label>
                    </div>
                    <span class="text-xs font-bold text-gray-400">${price} เครดิต</span>
                </div>
            `;
        }).join('');

        Swal.fire({
            title: 'ยืนยันการขอคำปรึกษา',
            html: `
                <div class="text-left space-y-3">
                    <div class="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                        <div class="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                            ${advisor.displayName.charAt(0)}
                        </div>
                        <div>
                            <p class="font-bold text-gray-900">${advisor.displayName}</p>
                            <p class="text-sm text-gray-600">${advisor.title || 'หมอดู'}</p>
                        </div>
                    </div>

                    <div class="border border-gray-200 rounded-lg p-3">
                        <p class="font-semibold text-gray-900 mb-2">เลือกหัวข้อที่ต้องการปรึกษา (เลือกได้ 1 หัวข้อ):</p>
                        <div class="max-h-40 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                            ${specialtiesHtml}
                        </div>
                    </div>

                    <div class="space-y-2 mt-2">
                        <div class="flex justify-between">
                            <span class="text-gray-600">ราคา:</span>
                            <span class="font-bold text-gray-900"><span id="swal-price-display">${initialPrice}</span> เครดิต</span>
                        </div>
                        <div class="flex justify-between border-t pt-2">
                            <span class="text-gray-600">เครดิตของคุณ:</span>
                            <span class="font-bold text-green-600">${user?.credits || 0} เครดิต</span>
                        </div>
                    </div>
                </div>
            `,
            icon: 'question',
            didOpen: () => {
                const radios = document.querySelectorAll('.specialty-radio');
                const priceDisplay = document.getElementById('swal-price-display');
                radios.forEach(radio => {
                    radio.addEventListener('change', (e) => {
                        if (e.target.checked) {
                            priceDisplay.innerText = e.target.getAttribute('data-price');
                        }
                    });
                });
            },
            showCancelButton: true,
            confirmButtonColor: '#9333ea',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-2xl'
            },
            showLoaderOnConfirm: true,
            preConfirm: async () => {
                try {
                    // Get selected topic
                    const selectedRadio = document.querySelector('.specialty-radio:checked');

                    if (!selectedRadio) {
                        Swal.showValidationMessage('กรุณาเลือกหัวข้อที่ต้องการปรึกษา');
                        return false;
                    }

                    const selectedTopic = selectedRadio.value;
                    const price = parseFloat(selectedRadio.getAttribute('data-price')) || 0;

                    // Credit check
                    if ((user?.credits || 0) < price) {
                        Swal.showValidationMessage(`เครดิตไม่เพียงพอ (ต้องการ ${price} เครดิต)`);
                        return false;
                    }

                    const payload = {
                        advisorId: advisor._id || advisor.id,
                        method: 'chat',
                        duration: 30,
                        service: `อื่นๆ: ${selectedTopic}`
                    };

                    console.log('🔮 [handleTrialSession] Sending booking request:', payload);

                    // Create booking
                    const response = await axiosInstance.post('/bookings', payload);

                    console.log('🔮 [handleTrialSession] Response:', response.data);

                    if (response.data.success) {
                        try {
                            await refreshUser();
                        } catch (err) {
                            console.error('Error refreshing user credits:', err);
                        }
                        return response.data.data;
                    } else {
                        throw new Error(response.data.message || 'ไม่สามารถสร้างการจองได้');
                    }
                } catch (error) {
                    console.error('❌ [handleTrialSession] Error:', error);
                    Swal.showValidationMessage(
                        error.response?.data?.message || error.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ'
                    );
                }
            }
        }).then((result) => {
            console.log('🔮 [handleTrialSession] Dialog closed. Result:', result);
            if (result.isConfirmed && result.value) {
                const booking = result.value;
                console.log('🔮 [handleTrialSession] Navigating to chat:', booking._id);
                navigate(`/chat/${booking._id}`);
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

    const handleFavorite = async () => {
        if (!isAuthenticated) {
            showLoginAlert();
            return;
        }

        try {
            // Optimistic update
            const newStatus = !isFavorite;
            setIsFavorite(newStatus);

            // Use id from useParams directly to ensure we have the correct ID
            const response = await axiosInstance.put(`/users/favorites/${id}`);

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: response.data.message,
                    timer: 1500,
                    showConfirmButton: false,
                    position: 'top-end',
                    toast: true
                });

                // If API returned actual status, verify it matches
                if (response.data.isFavorite !== undefined) {
                    setIsFavorite(response.data.isFavorite);
                } else {
                    // If API didn't return status, re-fetch to be safe
                    checkFavoriteStatus();
                }
            }
        } catch (error) {
            console.error('Error toggling favorite:', error);
            setIsFavorite(!isFavorite); // Revert on error
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: 'ไม่สามารถบันทึกรายการโปรดได้',
                timer: 1500,
                showConfirmButton: false
            });
        }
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

    if (error || (!isLoading && !advisor)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-purple-50">
                <div className="text-center bg-white rounded-2xl shadow-lg p-8">
                    <p className="text-gray-600 mb-4">{error || 'ไม่พบข้อมูลหมอดู'}</p>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={fetchAdvisor}
                            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                        >
                            ลองใหม่
                        </button>
                        <button
                            onClick={() => navigate('/advisors')}
                            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                        >
                            กลับไปหน้ารายการ
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50 to-pink-50">
            {/* Service Selection Popup */}
            {showServicePopup && selectedService && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setShowServicePopup(false)}>
                    <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up" onClick={(e) => e.stopPropagation()}>
                        {/* Header */}
                        <div className={`bg-gradient-to-r ${selectedService.color} p-5 text-white relative rounded-t-3xl`}>
                            <button
                                onClick={() => setShowServicePopup(false)}
                                className="absolute top-3 right-3 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all hover:scale-110"
                            >
                                <span className="text-xl leading-none font-light">×</span>
                            </button>
                            <div className="flex items-center gap-2.5">
                                <div className="w-11 h-11 bg-white/25 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg">
                                    <selectedService.icon className="w-6 h-6" />
                                </div>
                                <h2 className="text-lg font-bold tracking-tight">{selectedService.title}</h2>
                            </div>
                        </div>

                        {/* Service Options */}
                        <div className="p-4 space-y-2.5 bg-gradient-to-b from-gray-50 to-white">
                            {selectedService.options.map((option, index) => {
                                const IconComponent = option.icon || selectedService.icon;
                                return (
                                    <button
                                        key={index}
                                        onClick={() => handleServiceSelect(option)}
                                        className="w-full p-3.5 bg-white rounded-xl transition-all hover:shadow-lg group border border-gray-100 hover:border-cyan-200 active:scale-[0.98]"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-11 h-11 bg-gradient-to-br ${selectedService.color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-md group-hover:shadow-lg transition-all`}>
                                                <IconComponent className="w-5.5 h-5.5 text-white" />
                                            </div>
                                            <div className="flex-1 text-left">
                                                <p className="font-semibold text-gray-900 text-sm leading-tight">{option.name}</p>
                                                {option.note && (
                                                    <p className="text-xs text-gray-500 mt-0.5">{option.note}</p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1 bg-gradient-to-br from-yellow-50 to-amber-50 px-2.5 py-1.5 rounded-lg border border-yellow-200/50">
                                                <Coins className="w-4 h-4 text-yellow-600" />
                                                <span className="text-base font-bold text-yellow-700">{option.price}</span>
                                            </div>
                                            <ChevronRight className="w-4.5 h-4.5 text-gray-300 group-hover:text-cyan-500 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                                        </div>
                                    </button>
                                );
                            })}

                            {/* Book Appointment Button */}
                            <button
                                onClick={() => {
                                    setShowServicePopup(false);
                                    navigate(`/booking/${advisor._id || advisor.id}`);
                                }}
                                className="w-full mt-3 p-3.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:shadow-xl hover:from-green-600 hover:to-emerald-600 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                            >
                                <Calendar className="w-5 h-5" />
                                นัดเวลาดูดวง
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Hero Section */}
            <div className="relative text-white overflow-hidden">
                {/* Cover Image Background */}
                {advisor.coverImage ? (
                    <>
                        <div
                            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                            style={{
                                backgroundImage: `url(${advisor.coverImage})`
                            }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>
                    </>
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-900 via-purple-800 to-pink-800"></div>
                )}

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
                            <div className="w-32 h-32 rounded-2xl bg-white p-1.5 shadow-2xl overflow-hidden">
                                {advisor.avatar ? (
                                    <img
                                        src={advisor.avatar}
                                        alt={advisor.displayName}
                                        className="w-full h-full rounded-xl object-cover"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                            e.target.nextSibling.style.display = 'flex';
                                        }}
                                    />
                                ) : null}
                                <div
                                    className={`w-full h-full rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-5xl font-bold ${advisor.avatar ? 'hidden' : ''}`}
                                >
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
                                    <BadgeCheck className="w-6 h-6 text-white fill-blue-500" />
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 mb-4">
                                <div className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-amber-200 to-yellow-400 text-yellow-900 rounded-full text-sm font-bold shadow-sm">
                                    <Crown className="w-4 h-4" />
                                    <span>{advisor.title}</span>
                                </div>
                            </div>

                            <div className="mb-4">
                                <span className="text-purple-200 text-xs font-semibold uppercase tracking-wider mb-2 block">ความเชี่ยวชาญ</span>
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

                            <div className="flex flex-wrap gap-3 mb-4">
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-lg">
                                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                    <span className="font-bold">{Number(advisor.rating || 0).toFixed(1)}</span>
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
                        {/* Tabs */}
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                                        <Sparkles className="w-5 h-5 text-purple-600" />
                                        เกี่ยวกับหมอดู
                                    </h3>
                                    <p className="text-gray-700 leading-relaxed">{advisor.description}</p>

                                    {advisor.fortuneTellingRules && (
                                        <div className="mt-6 p-4 bg-purple-50 rounded-xl border border-purple-100">
                                            <h4 className="text-md font-bold text-purple-800 mb-2 flex items-center gap-2">
                                                กติกาดูดวง
                                            </h4>
                                            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                                                {advisor.fortuneTellingRules}
                                            </p>
                                        </div>
                                    )}
                                </div>

                            </div>
                        </div>

                        {/* Reviews Section */}
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                    รีวิว ({reviews.length})
                                </h3>
                                {isAuthenticated && user?.role !== 'advisor' && (
                                    <button
                                        onClick={() => setShowReviewForm(!showReviewForm)}
                                        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all text-sm"
                                    >
                                        {showReviewForm ? 'ยกเลิก' : 'เขียนรีวิว'}
                                    </button>
                                )}
                                {isAuthenticated && user?.role === 'advisor' && (
                                    <p className="text-sm text-gray-500 italic">
                                        บัญชีหมอดูไม่สามารถระบุรีวิวได้
                                    </p>
                                )}
                                {!isAuthenticated && (
                                    <p className="text-sm text-gray-500 italic">
                                        กรุณาเข้าสู่ระบบเพื่อเขียนรีวิว
                                    </p>
                                )}
                            </div>

                            {/* Review Form */}
                            {showReviewForm && isAuthenticated && (
                                <div className="mb-6 p-4 bg-purple-50 rounded-xl border border-purple-200">
                                    <h4 className="font-semibold text-gray-900 mb-3">ให้คะแนนและรีวิว</h4>

                                    {/* Booking Selection */}
                                    {availableBookings.length > 1 && (
                                        <div className="mb-4">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">เลือกการจองที่ต้องการรีวิว</label>
                                            <select
                                                value={selectedBookingId}
                                                onChange={(e) => setSelectedBookingId(e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            >
                                                {availableBookings.map((booking) => (
                                                    <option key={booking._id} value={booking._id}>
                                                        {booking.service} - {booking.method === 'chat' ? 'แชท' : booking.method === 'phone' ? 'โทร' : 'วิดีโอคอล'} - {new Date(booking.completedAt || booking.createdAt).toLocaleDateString('th-TH')}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    {/* Rating */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">คะแนน</label>
                                        <div className="flex items-center gap-2">
                                            {[1, 2, 3, 4, 5].map((rating) => (
                                                <button
                                                    key={rating}
                                                    type="button"
                                                    onClick={() => setReviewRating(rating)}
                                                    className="focus:outline-none"
                                                >
                                                    <Star
                                                        className={`w-8 h-8 transition-colors ${rating <= reviewRating
                                                            ? 'text-yellow-500 fill-yellow-500'
                                                            : 'text-gray-300'
                                                            }`}
                                                    />
                                                </button>
                                            ))}
                                            <span className="ml-2 text-sm text-gray-600">{reviewRating}/5</span>
                                        </div>
                                    </div>

                                    {/* Comment */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">ความคิดเห็น</label>
                                        <textarea
                                            value={reviewComment}
                                            onChange={(e) => setReviewComment(e.target.value)}
                                            placeholder="เขียนรีวิวของคุณ..."
                                            rows="4"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none"
                                        />
                                    </div>

                                    {/* Submit Button */}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => {
                                                setShowReviewForm(false);
                                                setReviewComment('');
                                                setReviewRating(5);
                                            }}
                                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                                        >
                                            ยกเลิก
                                        </button>
                                        <button
                                            onClick={handleSubmitReview}
                                            disabled={isSubmittingReview || !reviewComment.trim()}
                                            className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isSubmittingReview ? 'กำลังส่ง...' : 'ส่งรีวิว'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Reviews List */}
                            <div className="space-y-4">
                                {reviews.length === 0 ? (
                                    <div className="text-center py-8">
                                        <Star className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                        <p className="text-gray-500">ยังไม่มีรีวิว</p>
                                        {!isAuthenticated && (
                                            <p className="text-sm text-gray-400 mt-2">ล็อกอินเพื่อเขียนรีวิวแรก</p>
                                        )}
                                        {isAuthenticated && !canReview && (
                                            <p className="text-sm text-gray-400 mt-2">จองและใช้บริการเพื่อเขียนรีวิว</p>
                                        )}
                                    </div>
                                ) : (
                                    reviews.map((review) => (
                                        <div key={review._id || review.id} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    {review.user?.avatar ? (
                                                        <img
                                                            src={review.user.avatar}
                                                            alt={review.user.name || 'User'}
                                                            className="w-10 h-10 rounded-full object-cover shadow-sm bg-gray-100"
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-bold shadow-sm">
                                                            {review.user?.name?.charAt(0) || review.userName?.charAt(0) || 'U'}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-semibold text-gray-900">
                                                            {review.user?.name || review.userName || 'ผู้ใช้'}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {new Date(review.createdAt || review.date).toLocaleDateString('th-TH', {
                                                                year: 'numeric',
                                                                month: 'long',
                                                                day: 'numeric'
                                                            })}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`w-4 h-4 ${i < (review.rating || 5)
                                                                ? 'text-yellow-500 fill-yellow-500'
                                                                : 'text-gray-300'
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-4 space-y-4">
                            {/* Contact Card */}
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">

                                <div className="space-y-3 hidden lg:block">
                                    {user?.role === 'advisor' ? (
                                        advisor._id === user?.advisorId ? (
                                            <button
                                                onClick={() => navigate('/advisor-dashboard')}
                                                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl font-bold text-xl shadow-xl shadow-blue-500/20 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all group"
                                            >
                                                <LayoutDashboard className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                                                แผงควบคุมของฉัน
                                            </button>
                                        ) : (
                                            <button
                                                disabled
                                                className="w-full py-4 bg-gray-200 text-gray-400 rounded-2xl font-bold text-xl cursor-not-allowed flex items-center justify-center gap-3"
                                            >
                                                <Sparkles className="w-6 h-6" />
                                                ดูดวงทันที
                                            </button>
                                        )
                                    ) : (
                                        <button
                                            onClick={() => setShowMobileMenu(true)}
                                            className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-2xl font-bold text-xl shadow-xl shadow-purple-500/20 flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all group"
                                        >
                                            <Sparkles className="w-6 h-6 animate-pulse group-hover:rotate-12 transition-transform" />
                                            ดูดวงทันที
                                        </button>
                                    )}
                                    {user?.role === 'advisor' && advisor._id !== user?.advisorId && (
                                        <p className="text-center text-xs text-gray-500 mt-2 italic px-2">
                                            * บัญชีหมอดูไม่สามารถเข้าถึงระบบดูดวงได้
                                        </p>
                                    )}
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Bottom Bar (Single Button) */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-5px_20px_-10px_rgba(0,0,0,0.1)] z-40 lg:hidden px-4 py-4 safe-area-bottom">
                {user?.role === 'advisor' ? (
                    advisor._id === user?.advisorId ? (
                        <button
                            onClick={() => navigate('/advisor-dashboard')}
                            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all"
                        >
                            <LayoutDashboard className="w-6 h-6" />
                            แผงควบคุมของฉัน
                        </button>
                    ) : (
                        <div className="space-y-2">
                            <button
                                disabled
                                className="w-full py-3.5 bg-gray-200 text-gray-400 rounded-2xl font-bold text-lg cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                <Sparkles className="w-6 h-6" />
                                ดูดวงทันที
                            </button>
                            <p className="text-center text-[10px] text-gray-500 italic">
                                * บัญชีหมอดูไม่สามารถเข้าถึงระบบดูดวงได้
                            </p>
                        </div>
                    )
                ) : (
                    <button
                        onClick={() => setShowMobileMenu(true)}
                        className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-purple-500/30 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                        <Sparkles className="w-6 h-6 animate-pulse" />
                        ดูดวงทันที
                    </button>
                )}
            </div>

            {/* Mobile Service Menu (All-in-One Popup) */}
            {/* Mobile Service Menu (All-in-One Popup) */}
            {
                showMobileMenu && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        {/* Backdrop */}
                        <div
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                            onClick={() => setShowMobileMenu(false)}
                        ></div>

                        {/* Menu Content (Card) */}
                        <div className="relative bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden transform transition-all animate-in zoom-in-95 duration-200 max-h-[85vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 flex justify-between items-center relative">
                                <h3 className="text-xl font-bold text-white text-center w-full">ดูดวงแบบไหน</h3>
                                <button
                                    onClick={() => setShowMobileMenu(false)}
                                    className="absolute right-4 p-1 bg-white/20 rounded-full hover:bg-white/30 text-white transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* List */}
                            <div className="p-4 space-y-4">
                                {/* 1. Normal Video/Phone */}
                                {(advisor.contactMethods?.video || advisor.contactMethods?.phone) && (
                                    <div className="space-y-3">
                                        <div className="text-xs font-bold text-purple-600 uppercase tracking-wider ml-2">1. โทรเสียง/วิดีโอคอล ({advisor.sessionDuration || 30} นาที)</div>
                                        {advisor.contactMethods?.video && (
                                            <button
                                                onClick={() => {
                                                    handleCall('video', advisor.sessionDuration || 30);
                                                    setShowMobileMenu(false);
                                                }}
                                                className="w-full flex items-center gap-4 p-2 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors group border border-purple-100"
                                            >
                                                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center shrink-0">
                                                    <Video className="w-6 h-6 text-white" />
                                                </div>
                                                <div className="flex-1 text-left">
                                                    <div className="font-bold text-gray-700">วิดีโอคอลสด ({advisor.sessionDuration || 30} นาที)</div>
                                                    <div className="flex items-center gap-1 text-purple-700 font-bold">
                                                        <Coins className="w-4 h-4" />
                                                        <span>{advisor.videoPrice || 249}</span>
                                                    </div>
                                                </div>
                                            </button>
                                        )}
                                        {advisor.contactMethods?.phone && (
                                            <button
                                                onClick={() => {
                                                    handleCall('audio', advisor.sessionDuration || 30);
                                                    setShowMobileMenu(false);
                                                }}
                                                className="w-full flex items-center gap-4 p-2 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors group border border-blue-100"
                                            >
                                                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shrink-0">
                                                    <Phone className="w-6 h-6 text-white" />
                                                </div>
                                                <div className="flex-1 text-left">
                                                    <div className="font-bold text-gray-700">โทรคุยสด ({advisor.sessionDuration || 30} นาที)</div>
                                                    <div className="flex items-center gap-1 text-blue-700 font-bold">
                                                        <Coins className="w-4 h-4" />
                                                        <span>{advisor.phonePrice || 199}</span>
                                                    </div>
                                                </div>
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* 2. Trial Session */}
                                {advisor.enableTrial && (
                                    <div className="space-y-3">
                                        <div className="text-xs font-bold text-orange-600 uppercase tracking-wider ml-2">2. ทดลองดูสด (10 นาที)</div>
                                        <button
                                            onClick={() => {
                                                handleCall('trial', 10); // Special type for trial
                                                setShowMobileMenu(false);
                                            }}
                                            className="w-full flex items-center gap-4 p-2 bg-orange-50 hover:bg-orange-100 rounded-xl transition-colors group border border-orange-100"
                                        >
                                            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center shrink-0">
                                                <Phone className="w-6 h-6 text-white" />
                                            </div>
                                            <div className="flex-1 text-left">
                                                <div className="font-bold text-gray-700">ทดลองดูดวง/โทรสด (10 นาที)</div>
                                                <div className="flex items-center gap-1 text-orange-700 font-bold">
                                                    <Coins className="w-4 h-4" />
                                                    <span>{advisor.trialPrice || 129}</span>
                                                </div>
                                            </div>
                                        </button>
                                    </div>
                                )}

                                {/* 3. Chat Question */}
                                {advisor.quickQuestionPrice > 0 && (
                                    <div className="space-y-3">
                                        <div className="text-xs font-bold text-blue-600 uppercase tracking-wider ml-2">3. ราคาต่อ 1 คำถาม</div>
                                        <button
                                            onClick={() => {
                                                handleChat({ name: '1 คำถาม (แชท)', price: advisor.quickQuestionPrice, duration: null });
                                                setShowMobileMenu(false);
                                            }}
                                            className="w-full flex items-center gap-4 p-2 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors border border-blue-100"
                                        >
                                            <div className="w-12 h-12 bg-blue-400 rounded-full flex items-center justify-center shrink-0">
                                                <MessageCircle className="w-6 h-6 text-white" />
                                            </div>
                                            <div className="flex-1 text-left">
                                                <div className="font-bold text-gray-700">ถาม 1 คำถาม (แชท)</div>
                                                <div className="flex items-center gap-1 text-blue-700 font-bold">
                                                    <Coins className="w-4 h-4" />
                                                    <span>{advisor.quickQuestionPrice}</span>
                                                </div>
                                            </div>
                                        </button>
                                    </div>
                                )}

                                {/* 4. Other services */}
                                {advisor.enableOtherService && (
                                    <div className="space-y-3">
                                        <div className="text-xs font-bold text-green-600 uppercase tracking-wider ml-2">4. บริการพิเศษอื่นๆ</div>
                                        <button
                                            onClick={() => {
                                                // Handle other service (might need a new handler or reuse handleChat/handleTrial)
                                                handleTrialSession(); // Reuse for now or customize
                                                setShowMobileMenu(false);
                                            }}
                                            className="w-full flex items-center gap-4 p-2 bg-green-50 hover:bg-green-100 rounded-xl transition-colors border border-green-100"
                                        >
                                            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shrink-0">
                                                <Sparkles className="w-6 h-6 text-white" />
                                            </div>
                                            <div className="flex-1 text-left">
                                                <div className="font-bold text-gray-700">ดูฤกษ์, วางฤกษ์, เบอร์มงคล, อื่นๆ</div>
                                                <div className="flex items-center gap-1 text-green-700 font-bold">
                                                    <Coins className="w-4 h-4" />
                                                    <span>{advisor.otherServicePrice || 299}</span>
                                                </div>
                                            </div>
                                        </button>
                                    </div>
                                )}

                                {/* 5. Appointment Booking (Free Chat for details) */}
                                <div className="space-y-3">
                                    <div className="text-xs font-bold text-pink-600 uppercase tracking-wider ml-2">5. นัดหมายดูดวงล่วงหน้า</div>
                                    <button
                                        onClick={() => {
                                            handleAppointmentChat();
                                            setShowMobileMenu(false);
                                        }}
                                        className="w-full flex items-center gap-4 p-2 bg-pink-50 hover:bg-pink-100 rounded-xl transition-colors border border-pink-100"
                                    >
                                        <div className="w-12 h-12 bg-pink-500 rounded-full flex items-center justify-center shrink-0">
                                            <Calendar className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="flex-1 text-left">
                                            <div className="font-bold text-gray-700">นัดดูดวง (คุยรายละเอียด)</div>
                                            <div className="text-[10px] text-pink-600 font-medium">คุยแชทนัดหมายได้ฟรี ไม่ใช้เครดิต</div>
                                        </div>
                                    </button>
                                </div>


                            </div>


                        </div>
                    </div>
                )
            }
            {/* Spacer for mobile bottom bar */}
            <div className="h-20 lg:hidden"></div>
        </div >
    );
};
