import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Clock, X, MessageCircle, CreditCard, MessageSquare, CheckCircle, Video, Phone } from 'lucide-react';
import { api } from '../../services/api';
import axiosInstance from '../../services/axios';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { formatCredits } from '../../utils/helpers';

export const MyBookingsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [bookings, setBookings] = useState([]);
    const [quickQuestions, setQuickQuestions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, upcoming, past, cancelled

    // Set default tab to chats for everyone
    const [activeTab, setActiveTab] = useState('chats');
    const [unseenIds, setUnseenIds] = useState([]);

    useEffect(() => {
        // Check if tab parameter is set
        const tabParam = searchParams.get('tab');
        if (tabParam === 'chats') {
            setActiveTab('chats');
        } else if (tabParam === 'calls') {
            setActiveTab('calls');
        }
    }, [searchParams]);

    useEffect(() => {
        loadBookings();
        loadQuickQuestions();
    }, []);

    const loadBookings = async () => {
        setIsLoading(true);
        try {
            const response = await axiosInstance.get('/bookings');
            if (response.data.success) {
                setBookings(response.data.data || []);
            }
        } catch (error) {
            console.error('Error loading bookings:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const loadQuickQuestions = async () => {
        try {
            const response = await axiosInstance.get('/quick-questions/user');
            if (response.data.success) {
                const qs = response.data.data || [];
                setQuickQuestions(qs);

                // Initial unseen logic
                const seenIds = JSON.parse(localStorage.getItem('seen_user_items') || '[]');
                const newlyUnseen = qs
                    .filter(q => (q.status === 'answered') && !seenIds.includes(q._id))
                    .map(q => q._id);

                setUnseenIds(prev => [...new Set([...prev, ...newlyUnseen])]);
            }
        } catch (error) {
            console.error('Error loading quick questions:', error);
        }
    };

    const getStatusVariant = (status) => {
        const map = {
            pending: 'warning',
            pending_payment: 'warning',
            confirmed: 'primary',
            completed: 'success',
            cancelled: 'danger',
        };
        return map[status] || 'default';
    };

    const getStatusText = (status) => {
        const map = {
            pending: 'รอยืนยัน',
            pending_payment: 'รอชำระเงิน',
            confirmed: 'ยืนยันแล้ว',
            completed: 'เสร็จสิ้น',
            cancelled: 'ยกเลิก',
            'in-progress': 'รอตอบ',
        };
        return map[status] || status;
    };

    const filteredBookings = bookings.filter(booking => {
        if (filter === 'all') return true;
        if (filter === 'upcoming') return booking.status === 'confirmed' || booking.status === 'pending';
        if (filter === 'past') return booking.status === 'completed';
        if (filter === 'cancelled') return booking.status === 'cancelled';
        return true;
    });

    // Chat History - Only chat and quick questions
    const conversationHistory = React.useMemo(() => {
        // Collect QQ booking IDs to avoid duplicates (show QQ card instead of generic booking card)
        const qqBookingIds = new Set();
        quickQuestions.forEach(qq => {
            if (qq.booking && typeof qq.booking === 'object') qqBookingIds.add(qq.booking._id);
            else if (qq.booking) qqBookingIds.add(qq.booking);
        });

        // Filter bookings: ONLY chat
        const commBookings = bookings.filter(b => {
            const isChat = b.method === 'chat';
            // When filtering out bookings that belong to QQs, we want to make sure the QQ card reflects the unread status
            const hasQQ = qqBookingIds.has(b._id);
            return isChat && !hasQQ;
        });

        // Combine
        const combined = [
            ...quickQuestions.map(qq => {
                // Find matching booking to get unreadCount (important for red dot)
                const bookingId = typeof qq.booking === 'object' ? qq.booking?._id : qq.booking;
                const matchingBooking = bookings.find(b => b._id === bookingId);
                const unreadCount = matchingBooking?.unreadCount || 0;

                return {
                    ...qq,
                    unreadCount: unreadCount,
                    bookingId: bookingId, // Store strictly for easy access
                    _type: 'qq',
                    _sortDate: qq.createdAt
                };
            }),
            ...commBookings.map(b => ({ ...b, _type: 'booking', _sortDate: b.scheduledAt || b.createdAt }))
        ];

        // Sort by date desc
        return combined.sort((a, b) => new Date(b._sortDate) - new Date(a._sortDate));
    }, [bookings, quickQuestions]);

    // Call History - Only documented calls that were actually answered
    const callHistory = React.useMemo(() => {
        return bookings
            .filter(b => {
                const isCall = ['video', 'phone', 'audio'].includes(b.method);
                // Only show calls that were actually answered/connected
                return isCall && b.isAnswered === true;
            })
            .sort((a, b) => new Date(b.scheduledAt || b.createdAt) - new Date(a.scheduledAt || a.createdAt));
    }, [bookings]);

    const isAdvisor = user?.role === 'advisor';

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <h1 className="text-3xl font-extrabold">
                        {isAdvisor ? 'ประวัติการให้บริการ' : 'รายการดูดวงของฉัน'}
                    </h1>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {/* Tabs */}
                <div className="flex gap-3 mb-6 border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('chats')}
                        className={`px-4 py-2 font-semibold border-b-2 transition-colors ${activeTab === 'chats'
                            ? 'border-purple-600 text-purple-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <MessageSquare className="w-4 h-4 inline mr-2" />
                        ประวัติการสนทนา
                    </button>
                    <button
                        onClick={() => setActiveTab('calls')}
                        className={`px-4 py-2 font-semibold border-b-2 transition-colors ${activeTab === 'calls'
                            ? 'border-purple-600 text-purple-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        <Phone className="w-4 h-4 inline mr-2" />
                        ประวัติการโทร
                    </button>
                </div>

                {/* Bookings Tab (HIDDEN FOR ALL) */}
                {/* 
                {activeTab === 'bookings' && ( ... )} 
                */}

                {activeTab === 'bookings' ? (
                    // This block will never be reached as activeTab is never 'bookings'
                    null
                ) : activeTab === 'chats' ? (
                    // Chats Tab
                    isLoading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
                        </div>
                    ) : conversationHistory.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 text-lg">ไม่พบประวัติการสนทนา</p>
                            <Button
                                variant="primary"
                                className="mt-4"
                                onClick={() => navigate('/advisors')}
                            >
                                ค้นหาหมอดู
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {conversationHistory.map((item) => {
                                // ------------------------------------------------
                                // RENDER GENERIC BOOKING CARD (Chat/Video/Call)
                                // ------------------------------------------------
                                if (item._type === 'booking') {
                                    const booking = item;
                                    // Determine counterpart (who we are talking to)
                                    const counterpartName = isAdvisor
                                        ? (booking.user?.name || booking.user?.fullname || 'ลูกค้า')
                                        : (booking.advisor?.displayName || booking.advisor?.user?.name || 'หมอดู');
                                    const counterpartAvatar = isAdvisor
                                        ? booking.user?.avatar
                                        : (booking.advisor?.user?.avatar || booking.advisor?.avatar);
                                    const linkTarget = isAdvisor ? null : `/advisor/${booking.advisor?.id || booking.advisor?._id}`;

                                    const isUnseen = booking.unreadCount > 0 || unseenIds.includes(booking._id);

                                    return (
                                        <Card
                                            key={booking._id}
                                            variant="elevated"
                                            padding="md"
                                            hoverable
                                            className={`relative border-l-4 border-l-emerald-500 transition-all ${isUnseen ? 'bg-emerald-50' : 'bg-white'}`}
                                            onClick={() => {
                                                if (isUnseen) {
                                                    setUnseenIds(prev => {
                                                        const next = prev.filter(id => id !== booking._id);
                                                        const seenIds = JSON.parse(localStorage.getItem('seen_user_items') || '[]');
                                                        localStorage.setItem('seen_user_items', JSON.stringify([...new Set([...seenIds, booking._id])]));
                                                        return next;
                                                    });
                                                }
                                                if (booking.status === 'confirmed' || booking.status === 'in-progress' || booking.status === 'completed') {
                                                    navigate(`/chat/${booking.id || booking._id}`);
                                                }
                                            }}
                                        >
                                            {/* Numerical Notification Badge (Top Right) */}
                                            {isUnseen && (
                                                <div className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold min-w-[20px] h-[20px] flex items-center justify-center rounded-full border-2 border-white shadow-md z-10 px-1">
                                                    {booking.unreadCount > 0
                                                        ? (booking.unreadCount > 99 ? '99+' : booking.unreadCount)
                                                        : <div className="w-1.5 h-1.5 bg-white rounded-full" />
                                                    }
                                                </div>
                                            )}
                                            <div className="flex flex-col md:flex-row gap-4">
                                                <div
                                                    className={`relative cursor-pointer transition-opacity hover:opacity-80 ${!linkTarget && 'cursor-default hover:opacity-100'}`}
                                                    onClick={(e) => {
                                                        if (linkTarget) {
                                                            e.stopPropagation();
                                                            navigate(linkTarget);
                                                        }
                                                    }}
                                                >
                                                    <Avatar
                                                        src={counterpartAvatar}
                                                        alt={counterpartName}
                                                        size="md"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div>
                                                            <h3
                                                                className={`text-lg font-bold mb-1 transition-colors ${linkTarget ? 'cursor-pointer hover:text-purple-600' : ''}`}
                                                                onClick={(e) => {
                                                                    if (linkTarget) {
                                                                        e.stopPropagation();
                                                                        navigate(linkTarget);
                                                                    }
                                                                }}
                                                            >
                                                                {counterpartName}
                                                            </h3>
                                                            <div className="flex gap-2">
                                                                <Badge variant={getStatusVariant(booking.status)}>
                                                                    {getStatusText(booking.status)}
                                                                </Badge>
                                                                <Badge variant="outline" className="flex items-center gap-1">
                                                                    {booking.method === 'video' ? <Video className="w-3 h-3" /> :
                                                                        booking.method === 'phone' || booking.method === 'audio' ? <Phone className="w-3 h-3" /> :
                                                                            <MessageSquare className="w-3 h-3" />}
                                                                    {booking.method}
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                        <p className="text-lg font-bold text-yellow-600">
                                                            {formatCredits(booking.price || booking.totalPrice)}
                                                        </p>
                                                    </div>

                                                    <div className="text-sm text-gray-500 mb-3 flex items-center gap-2">
                                                        <Calendar className="w-4 h-4" />
                                                        {format(new Date(booking.scheduledAt || booking.createdAt), 'PPP p', { locale: th })}
                                                    </div>

                                                    <div className="flex gap-2 mt-3 flex-wrap">
                                                        {(booking.status === 'confirmed' || booking.status === 'in-progress' || booking.status === 'completed') && booking.method === 'chat' && (
                                                            <Button
                                                                size="sm"
                                                                onClick={() => navigate(`/chat/${booking.id || booking._id}`)}
                                                                className="bg-purple-600 hover:bg-purple-700 text-white"
                                                            >
                                                                <MessageSquare className="w-4 h-4 mr-2" />
                                                                {booking.status === 'completed' ? 'ดูย้อนหลัง' : 'เข้าสู่ห้องแชท'}
                                                            </Button>
                                                        )}
                                                        {(booking.status === 'confirmed' || booking.status === 'in-progress') && booking.method !== 'chat' && (
                                                            <Button
                                                                size="sm"
                                                                onClick={() => navigate(`/call/${booking.id || booking._id}?type=${booking.method === 'phone' ? 'audio' : 'video'}`)}
                                                                className={booking.method === 'video' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}
                                                            >
                                                                {booking.method === 'video' ? <Video className="w-4 h-4 mr-2" /> : <Phone className="w-4 h-4 mr-2" />}
                                                                {booking.method === 'video' ? 'วิดีโอคอล' : 'โทร'}
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    );
                                }

                                // ------------------------------------------------
                                // RENDER QUICK QUESTION CARD (Original Logic)
                                // ------------------------------------------------
                                const qq = item;
                                console.log('QQ Item:', qq?._id, {
                                    questions: qq?.questions?.length,
                                    pricePerQuestion: qq?.pricePerQuestion,
                                    totalPrice: qq?.totalPrice,
                                    status: qq?.status
                                });
                                const status = qq.status;
                                // status='answered' and in unseen list (local storage check on load)
                                const hasUnreadAnswer = unseenIds.includes(qq._id);
                                const hasUnreadMessages = (qq.unreadCount || 0) > 0;

                                const advisor = qq.advisor;
                                // Logic for counterpart display
                                const counterpartName = isAdvisor
                                    ? (qq.user?.name || 'ลูกค้า')
                                    : (advisor?.displayName || advisor?.user?.name || 'หมอดู');
                                const counterpartAvatar = isAdvisor
                                    ? (qq.user?.avatar)
                                    : (advisor?.avatar || advisor?.user?.avatar);
                                const linkTarget = isAdvisor ? null : `/advisor/${advisor?.id || advisor?._id}`;

                                const bookingId = typeof qq.booking === 'object' ? qq.booking?._id : qq.booking;
                                const isUnseen = hasUnreadAnswer || hasUnreadMessages;

                                return (
                                    <Card
                                        key={qq._id}
                                        variant="elevated"
                                        padding="md"
                                        hoverable
                                        className={`relative border-l-4 border-l-blue-500 transition-all ${isUnseen ? 'bg-blue-50' : 'bg-white'}`}
                                        onClick={() => {
                                            if (isUnseen) {
                                                setUnseenIds(prev => {
                                                    const next = prev.filter(id => id !== qq._id);
                                                    const seenIds = JSON.parse(localStorage.getItem('seen_user_items') || '[]');
                                                    localStorage.setItem('seen_user_items', JSON.stringify([...new Set([...seenIds, qq._id])]));
                                                    return next;
                                                });
                                            }
                                            navigate(`/chat/${bookingId}`);
                                        }}
                                    >
                                        {/* Numerical Notification Badge (Top Right) */}
                                        {isUnseen && (
                                            <div className="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-bold min-w-[20px] h-[20px] flex items-center justify-center rounded-full border-2 border-white shadow-md z-10 px-1">
                                                {qq.unreadCount > 0
                                                    ? (qq.unreadCount > 99 ? '99+' : qq.unreadCount)
                                                    : <div className="w-1.5 h-1.5 bg-white rounded-full" />
                                                }
                                            </div>
                                        )}
                                        <div className="flex flex-col md:flex-row gap-4">
                                            <div
                                                className={`relative cursor-pointer transition-opacity hover:opacity-80 ${!linkTarget && 'cursor-default hover:opacity-100'}`}
                                                onClick={(e) => {
                                                    if (linkTarget) {
                                                        e.stopPropagation();
                                                        navigate(linkTarget);
                                                    }
                                                }}
                                            >
                                                <Avatar
                                                    src={counterpartAvatar}
                                                    alt={counterpartName}
                                                    size="md"
                                                />
                                                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 shadow-md">
                                                    <MessageSquare className="w-4 h-4 text-purple-600" />
                                                </div>
                                            </div>

                                            <div className="flex-1">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div>
                                                        <h3
                                                            className={`text-lg font-bold mb-1 flex items-center gap-2 transition-colors ${linkTarget ? 'cursor-pointer hover:text-purple-600' : ''}`}
                                                            onClick={(e) => {
                                                                if (linkTarget) {
                                                                    e.stopPropagation();
                                                                    navigate(linkTarget);
                                                                }
                                                            }}
                                                        >
                                                            {counterpartName}
                                                            {hasUnreadAnswer && (
                                                                <span className="px-2 py-1 bg-purple-600 text-white text-xs rounded-full animate-pulse">
                                                                    มีคำตอบใหม่
                                                                </span>
                                                            )}
                                                        </h3>
                                                        <div className="flex items-center gap-2">
                                                            <Badge variant={status === 'answered' ? 'success' : status === 'pending' ? 'warning' : 'default'}>
                                                                {status === 'answered' && 'ตอบแล้ว'}
                                                                {status === 'pending' && 'รอตอบ'}
                                                                {status === 'closed' && 'ปิดแล้ว'}
                                                                {status === 'pending_closure' && 'รอยืนยันปิด'}
                                                            </Badge>
                                                            <span className="text-sm text-gray-500">
                                                                {(qq.questions || []).length} คำถาม
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <p className="text-lg font-bold text-yellow-600">
                                                        {formatCredits(qq.totalPrice)}
                                                    </p>
                                                </div>

                                                <div className="text-sm text-gray-500 mb-3 flex items-center gap-2">
                                                    <Calendar className="w-4 h-4" />
                                                    {format(new Date(qq.createdAt), 'PPP p', { locale: th })}
                                                </div>

                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => navigate(`/chat/${bookingId}`)}
                                                        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white"
                                                    >
                                                        <MessageSquare className="w-4 h-4" />
                                                        {hasUnreadAnswer ? 'ดูคำตอบใหม่' : 'เปิดแชท'}
                                                    </Button>
                                                    {status === 'answered' && (
                                                        <Badge variant="success" className="flex items-center gap-1">
                                                            <CheckCircle className="w-4 h-4" />
                                                            ตอบครบแล้ว
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div >
                    )
                ) : (
                    // Calls Tab - Call History
                    isLoading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
                        </div>
                    ) : callHistory.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                            <Phone className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 text-lg">ไม่พบประวัติการโทร</p>
                            <Button
                                variant="primary"
                                className="mt-4"
                                onClick={() => navigate('/advisors')}
                            >
                                ค้นหาหมอดู
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {callHistory.map(booking => {
                                const counterpartName = isAdvisor
                                    ? (booking.user?.name || booking.user?.fullname || 'ลูกค้า')
                                    : (booking.advisor?.displayName || booking.advisor?.user?.name || 'หมอดู');
                                const counterpartAvatar = isAdvisor
                                    ? booking.user?.avatar
                                    : (booking.advisor?.user?.avatar || booking.advisor?.profileImage || booking.advisor?.avatar);
                                const linkTarget = isAdvisor ? null : `/advisor/${booking.advisor?.id || booking.advisor?._id}`;

                                return (
                                    <Card key={booking._id} variant="elevated" padding="lg" hoverable>
                                        <div className="flex flex-col md:flex-row gap-6">
                                            <div
                                                className={`cursor-pointer transition-opacity hover:opacity-80 ${!linkTarget && 'cursor-default hover:opacity-100'}`}
                                                onClick={(e) => {
                                                    if (linkTarget) {
                                                        e.stopPropagation();
                                                        navigate(linkTarget);
                                                    }
                                                }}
                                            >
                                                <Avatar
                                                    src={counterpartAvatar}
                                                    alt={counterpartName}
                                                    size="lg"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <h3
                                                            className={`text-xl font-bold mb-1 transition-colors ${linkTarget ? 'cursor-pointer hover:text-purple-600' : ''}`}
                                                            onClick={(e) => {
                                                                if (linkTarget) {
                                                                    e.stopPropagation();
                                                                    navigate(linkTarget);
                                                                }
                                                            }}
                                                        >
                                                            {counterpartName}
                                                        </h3>
                                                        <div className="flex gap-2">
                                                            <Badge variant={booking.status === 'cancelled' ? 'danger' : getStatusVariant(booking.status)}>
                                                                {booking.status === 'cancelled' ? 'สายไม่ได้รับ' : getStatusText(booking.status)}
                                                            </Badge>
                                                            <Badge variant="outline" className="flex items-center gap-1">
                                                                {booking.method === 'video' ? <Video className="w-3 h-3" /> : <Phone className="w-3 h-3" />}
                                                                {booking.method === 'video' ? 'วิดีโอคอล' : 'โทรเสียง'}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    <p className="text-xl font-bold text-gray-400">
                                                        {formatCredits(booking.price || booking.totalPrice)}
                                                    </p>
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-3 text-gray-600 mb-4">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="w-5 h-5 text-purple-600" />
                                                        <span>{format(new Date(booking.scheduledAt || booking.createdAt), 'PPP', { locale: th })}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="w-5 h-5 text-purple-600" />
                                                        <span>{format(new Date(booking.scheduledAt || booking.createdAt), 'p', { locale: th })} ({booking.duration} นาที)</span>
                                                    </div>
                                                    {booking.service && (
                                                        <div className="flex items-center gap-2 col-span-2">
                                                            <Badge variant="outline" className="text-xs">{booking.service}</Badge>
                                                        </div>
                                                    )}
                                                </div>

                                                {booking.notes && (
                                                    <p className="mt-3 text-gray-600 text-sm bg-gray-50 p-3 rounded-lg border border-gray-100 italic">
                                                        "{booking.notes}"
                                                    </p>
                                                )}

                                                {booking.status === 'completed' && !booking.isReviewed && (
                                                    <div className="flex gap-3 mt-4">
                                                        {/* Review button hidden as per request */}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                    )
                )}
            </div >
        </div >
    );
};
