import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { IncomingCallNotification } from '../../components/advisor/IncomingCallNotification';
import { WithdrawalModal } from '../../components/advisor/WithdrawalModal';
import axiosInstance from '../../services/axios';
import {
    DollarSign, Users, Star, TrendingUp, Phone, Video,
    Clock, Bell, MessageSquare, HelpCircle, Banknote,
    CheckCircle, Sparkles, LogOut, ChevronRight
} from 'lucide-react';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';

// Components
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';

export const AdvisorDashboardPage = () => {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();

    // States
    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [incomingBooking, setIncomingBooking] = useState(null); // Modal Trigger
    const [allPendingBookings, setAllPendingBookings] = useState([]); // List Display
    const [pendingQuestions, setPendingQuestions] = useState([]);
    const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
    const [knownQuestionIds, setKnownQuestionIds] = useState([]);
    const [period, setPeriod] = useState('day'); // 'day', 'month', 'year'

    // Helper to get active stats based on period
    const activeStats = React.useMemo(() => {
        if (!stats) return { revenue: 0, count: 0 };
        if (period === 'day') return stats.dayStats || { revenue: 0, count: 0 };
        if (period === 'month') return stats.monthStats || { revenue: 0, count: 0 };
        if (period === 'year') return stats.yearStats || { revenue: 0, count: 0 };
        return { revenue: 0, count: 0 };
    }, [stats, period]);

    useEffect(() => {
        loadStats();
        loadPendingBookings();
        loadPendingQuestions();

        const pollInterval = setInterval(() => {
            checkIncomingCalls();
            loadPendingQuestions();
        }, 5000);

        return () => clearInterval(pollInterval);
    }, []);

    const categories = React.useMemo(() => {
        // Keywords that define Category 4 (Special Services)
        const specialKeywords = ['ฤกษ์', 'เบอร์', 'ศาสตร์', 'ลายมือ', 'อื่น ๆ', 'อื่นๆ', 'พิธีกรรม'];

        // Helper to check if a service is special
        const isSpecial = (serviceName) => {
            if (!serviceName) return false;
            return specialKeywords.some(key => serviceName.includes(key));
        };

        return {
            // Category 1: โทรและวิดีโอคอล (Already filtered to only answered if in-progress)
            calls: allPendingBookings.filter(b =>
                b.user &&
                (b.method === 'video' || b.method === 'phone' || b.method === 'audio') &&
                !b.service?.includes('ทดลอง')
            ),

            // Category 2: ทดลองดูดวงสด (Already filtered to only answered if in-progress)
            liveSessions: allPendingBookings.filter(b =>
                b.user &&
                !isSpecial(b.service) &&
                b.service?.includes('ทดลอง')
            ),

            // Category 4: แชทแบบบริการพิเศษ (Rituals/Dates)
            specialServices: allPendingBookings.filter(b =>
                b.user &&
                b.method === 'chat' &&
                isSpecial(b.service)
            ),

            // Category 3: คำถามด่วน 1 คำถาม
            quickQuestions: pendingQuestions.filter(qq => qq.user)
        };
    }, [allPendingBookings, pendingQuestions]);

    const loadStats = async () => {
        try {
            await refreshUser();
            const response = await axiosInstance.get('/advisors/stats');
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const loadPendingBookings = async () => {
        try {
            const [inProgressRes, confirmedRes, completedRes] = await Promise.all([
                axiosInstance.get('/bookings?status=in-progress'),
                axiosInstance.get('/bookings?status=confirmed'),
                axiosInstance.get('/bookings?status=completed&limit=10')
            ]);

            let bookings = [];
            if (inProgressRes.data.success) bookings = [...bookings, ...(inProgressRes.data.data || [])];
            if (confirmedRes.data.success) bookings = [...bookings, ...(confirmedRes.data.data || [])];
            if (completedRes.data.success) bookings = [...bookings, ...(completedRes.data.data || [])];

            const advisorBookings = bookings.filter(b =>
                b.advisor && b.advisor._id &&
                ((b.status === 'in-progress' && b.isAnswered) || b.status === 'confirmed' || b.status === 'completed') &&
                b.status !== 'cancelled' &&
                b.status !== 'pending_closure' &&
                b.status !== 'closed'
            );

            // Sort by createdAt desc to show newest first
            advisorBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            setAllPendingBookings(advisorBookings); // Show active tasks + recent history

            // Trigger Modal ONLY for Phone/Video that are In-Progress and NOT answered
            const calls = bookings.filter(b =>
                b.status === 'in-progress' &&
                !b.isAnswered &&
                (b.method === 'phone' || b.method === 'video' || b.method === 'audio')
            );

            if (calls.length > 0 && !incomingBooking) {
                setIncomingBooking(calls[0]);
                if ('Notification' in window && Notification.permission === 'granted') {
                    new Notification('มีสายเรียกเข้า', {
                        body: `${calls[0].user?.name || 'ลูกค้า'} ต้องการโทรคุยกับคุณ`,
                        icon: '/favicon.ico'
                    });
                }
            }
        } catch (error) {
            console.error('Error loading pending bookings:', error);
        }
    };

    const checkIncomingCalls = async () => {
        // Polling logic similar to loadPendingBookings but optimized
        try {
            const [inProgressRes, confirmedRes] = await Promise.all([
                axiosInstance.get('/bookings?status=in-progress'),
                axiosInstance.get('/bookings?status=confirmed')
            ]);

            let bookings = [];
            if (inProgressRes.data.success) bookings = [...bookings, ...(inProgressRes.data.data || [])];
            if (confirmedRes.data.success) bookings = [...bookings, ...(confirmedRes.data.data || [])];

            const advisorBookings = bookings.filter(b =>
                b.advisor && b.advisor._id &&
                (b.status === 'in-progress' || b.status === 'confirmed') &&
                b.status !== 'cancelled' &&
                b.status !== 'pending_closure' &&
                b.status !== 'closed'
            );

            setAllPendingBookings(advisorBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));

            const calls = bookings.filter(b =>
                b.status === 'in-progress' &&
                !b.isAnswered &&
                (b.method === 'phone' || b.method === 'video' || b.method === 'audio')
            );

            if (calls.length > 0) {
                const latest = calls[0];
                if (!incomingBooking || latest._id !== incomingBooking._id) {
                    setIncomingBooking(latest);
                }
            } else {
                setIncomingBooking(null);
            }

            // Notification for New Chat/Service Requests
            const newChats = bookings.filter(b =>
                b.status === 'in-progress' &&
                b.method === 'chat' &&
                !knownQuestionIds.includes(b._id)
            );

            if (newChats.length > 0) {
                const latestChat = newChats[0];
                if ('Notification' in window && Notification.permission === 'granted' && !knownQuestionIds.includes(latestChat._id)) {
                    new Notification('มีคำขอรับคำปรึกษาใหม่ (แชท)', {
                        body: `คุณมีการแชทใหม่จาก ${latestChat.user?.name || 'ลูกค้า'}: ${latestChat.service}`,
                        icon: '/favicon.ico'
                    });
                }
                setKnownQuestionIds(prev => [...new Set([...prev, ...newChats.map(c => c._id)])]);
            }
        } catch (error) {
            console.error('Polling error:', error);
        }
    };

    const loadPendingQuestions = async () => {
        try {
            const response = await axiosInstance.get('/quick-questions/pending');
            if (response.data.success) {
                const incomingQuestions = (response.data.data || []).filter(q =>
                    (q.status === 'pending' || q.status === 'answered') &&
                    q.status !== 'completed' &&
                    q.status !== 'closed' &&
                    q.status !== 'pending_closure'
                );
                const incomingIds = incomingQuestions.map(q => q._id);
                const seenIds = JSON.parse(localStorage.getItem('seen_questions') || '[]');

                setKnownQuestionIds(prev => [...new Set([...prev, ...incomingIds])]);
                setPendingQuestions(incomingQuestions);
            }
        } catch (error) {
            console.error('Error loading pending questions:', error);
        }
    };

    const handleAcceptCall = (booking) => {
        setIncomingBooking(null);
    };

    const handleRejectCall = () => {
        setIncomingBooking(null);
        loadPendingBookings();
    };

    if (isLoading) return <div className="flex h-screen items-center justify-center"><div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" /></div>;



    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            {incomingBooking && (
                <IncomingCallNotification
                    booking={incomingBooking}
                    onAccept={handleAcceptCall}
                    onReject={handleRejectCall}
                />
            )}

            <WithdrawalModal
                isOpen={isWithdrawModalOpen}
                onClose={() => setIsWithdrawModalOpen(false)}
                userCredits={user?.credits || 0}
                onSuccess={() => {
                    refreshUser();
                    loadStats();
                    setIsWithdrawModalOpen(false);
                }}
            />

            <header className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm px-4 py-3">
                <div className="container mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Avatar src={user?.avatar} fallback={user?.name?.[0]} size="sm" />
                        <div>
                            <h1 className="text-lg font-bold text-gray-800 leading-tight">Dashboard</h1>
                            <p className="text-xs text-gray-500">ยินดีต้อนรับ, {user?.name}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 self-end md:self-auto">
                        {/* Period Toggle */}
                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            {['day', 'month', 'year'].map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPeriod(p)}
                                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${period === p
                                        ? 'bg-white text-purple-600 shadow-sm'
                                        : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                >
                                    {p === 'day' ? 'วัน' : p === 'month' ? 'เดือน' : 'ปี'}
                                </button>
                            ))}
                        </div>

                        <div className="h-6 w-[1px] bg-gray-200 mx-1"></div>

                        <div className="flex items-center gap-3 bg-gray-50 rounded-full px-4 py-1.5 border border-gray-100">
                            <div className="flex items-center gap-2">
                                <div className="bg-yellow-100 p-1 rounded-full"><DollarSign className="w-3 h-3 text-yellow-600" /></div>
                                <span className="font-bold text-gray-700">{(user?.credits || 0).toLocaleString()}</span>
                            </div>
                            <div className="h-4 w-[1px] bg-gray-300 mx-1"></div>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs font-bold text-purple-600 hover:text-purple-700 p-0"
                                onClick={() => setIsWithdrawModalOpen(true)}
                            >
                                <Banknote className="w-3.5 h-3.5 mr-1" />
                                ถอนเงิน
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-6 space-y-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatsCard
                        icon={<DollarSign className="w-4 h-4 text-white" />}
                        bg="bg-gradient-to-br from-yellow-400 to-orange-500"
                        label={`รายได้ (${period === 'day' ? 'วันนี้' : period === 'month' ? 'เดือนนี้' : 'ปีนี้'})`}
                        value={(activeStats.revenue || 0).toLocaleString()}
                        subValue="บ."
                    />
                    <StatsCard
                        icon={<Users className="w-4 h-4 text-white" />}
                        bg="bg-gradient-to-br from-blue-500 to-indigo-600"
                        label={`ธุรกรรม (${period === 'day' ? 'วันนี้' : period === 'month' ? 'เดือนนี้' : 'ปีนี้'})`}
                        value={(activeStats.count || 0).toLocaleString()}
                        subValue="ครั้ง"
                    />
                    <StatsCard
                        icon={<Star className="w-4 h-4 text-white" />}
                        bg="bg-gradient-to-br from-pink-500 to-rose-600"
                        label="คะแนนเฉลี่ย"
                        value={stats?.averageRating ? Number(stats.averageRating).toFixed(1) : '0.0'}
                        subValue="ดาว"
                    />
                    <StatsCard
                        icon={<TrendingUp className="w-4 h-4 text-white" />}
                        bg="bg-gradient-to-br from-purple-500 to-purple-600"
                        label="ยอดเข้าชม"
                        value={stats?.views || 0}
                        subValue="ครั้ง"
                    />
                </div>

                {/* Advisor Menu Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card
                        className="p-4 border border-purple-100 bg-white hover:bg-purple-50 transition-colors cursor-pointer group"
                        onClick={() => navigate('/advisor/withdrawals')}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                                    <Clock className="w-5 h-5 text-purple-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">ประวัติการถอนเงิน</h3>
                                    <p className="text-xs text-gray-500">ดูรายการถอนเงินที่ผ่านมาของท่าน</p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-400" />
                        </div>
                    </Card>

                    <Card
                        className="p-4 border border-blue-100 bg-white hover:bg-blue-50 transition-colors cursor-pointer group"
                        onClick={() => navigate('/advisor/policy')}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                                    <HelpCircle className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">คู่มือและกฎระเบียบ</h3>
                                    <p className="text-xs text-gray-500">ศึกษาขั้นตอนการใช้งานและข้อตกลง</p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-400" />
                        </div>
                    </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* หมวด 1: โทรและวิดีโอคอล */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between border-b border-red-100 pb-2">
                            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
                                <div className="p-1.5 bg-red-500 rounded-lg shadow-sm"><Video className="w-4 h-4 text-white" /></div>
                                1. โทรและวิดีโอคอล
                            </h2>
                            {categories.calls.filter(b => b.status === 'in-progress').length > 0 && (
                                <span className="px-2 py-0.5 bg-purple-600 text-white text-[10px] rounded-full font-bold">
                                    {categories.calls.filter(b => b.status === 'in-progress').length} รายการ
                                </span>
                            )}
                        </div>
                        {categories.calls.length === 0 ? (
                            <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-400 text-xs italic">ไม่มีการเรียกเข้าโทร/วิดีโอ</div>
                        ) : (
                            <div className="space-y-3">
                                {categories.calls.map(booking => (
                                    <div key={booking._id} className={`p-4 rounded-xl border-l-4 shadow-sm bg-white transition-all ${(booking.status === 'in-progress' && booking.isAnswered) ? 'border-l-green-500 ring-1 ring-green-100' :
                                        booking.status === 'completed' ? 'border-l-gray-300 opacity-75' :
                                            'border-l-red-500 ring-1 ring-red-100'
                                        }`}>
                                        <div className="flex items-center gap-3">
                                            <Avatar src={booking.user?.avatar} size="md" className="border-2 border-white shadow-sm" />
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between">
                                                    <h3 className="font-bold text-gray-900 text-sm">{booking.user?.name}</h3>
                                                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${(booking.status === 'in-progress' && booking.isAnswered) ? 'bg-green-100 text-green-700 animate-pulse' :
                                                        booking.status === 'completed' ? 'bg-gray-100 text-gray-600' :
                                                            'bg-red-100 text-red-700 animate-pulse'
                                                        }`}>
                                                        {(booking.status === 'in-progress' && booking.isAnswered) ? 'กำลังสาย' :
                                                            (booking.status === 'in-progress' && !booking.isAnswered) ? 'ต้องการคุยด่วน' :
                                                                booking.status === 'completed' ? 'เสร็จสิ้น' :
                                                                    'รอกดรับสาย'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                                                    {booking.method === 'video' ? 'Video Call' :
                                                        booking.method === 'audio' ? 'Voice Call (Audio)' :
                                                            'Voice Call (Phone)'} • {booking.duration} นาที
                                                </div>
                                            </div>
                                            {booking.status !== 'completed' ? (
                                                <Button
                                                    size="sm"
                                                    className={`h-8 text-[11px] font-bold px-3 ${(booking.status === 'in-progress' && booking.isAnswered) ? 'bg-green-600' : 'bg-red-500 shadow-lg shadow-red-200'}`}
                                                    onClick={async () => {
                                                        if (booking.status === 'in-progress' && !booking.isAnswered) {
                                                            await axiosInstance.put(`/bookings/${booking._id}`, { isAnswered: true });
                                                        }
                                                        navigate(`/call/${booking._id}?type=${booking.method === 'video' ? 'video' : 'audio'}`);
                                                    }}
                                                >
                                                    {(booking.status === 'in-progress' && booking.isAnswered) ? 'เข้าห้อง' : 'รับสาย'}
                                                </Button>
                                            ) : (
                                                <div className="text-[10px] text-gray-400 font-medium">
                                                    {format(new Date(booking.createdAt), 'HH:mm', { locale: th })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* หมวด 2: ทดลองดูดวงสด/โทรเสียง */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between border-b border-purple-100 pb-2">
                            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
                                <div className="p-1.5 bg-purple-600 rounded-lg shadow-sm"><Phone className="w-4 h-4 text-white" /></div>
                                2. ทดลองดูดวงสด/โทรเสียง
                            </h2>
                            {categories.liveSessions.filter(b => b.status === 'in-progress').length > 0 && (
                                <span className="px-2 py-0.5 bg-purple-600 text-white text-[10px] rounded-full font-bold">
                                    {categories.liveSessions.filter(b => b.status === 'in-progress').length} รายการ
                                </span>
                            )}
                        </div>
                        {categories.liveSessions.length === 0 ? (
                            <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-400 text-xs italic">ไม่มีรายการด่วน</div>
                        ) : (
                            <div className="space-y-3">
                                {categories.liveSessions.map(booking => (
                                    <div
                                        key={booking._id}
                                        onClick={async () => {
                                            if (booking.status === 'in-progress' && !booking.isAnswered) {
                                                await axiosInstance.put(`/bookings/${booking._id}`, { isAnswered: true });
                                            }
                                            navigate(booking.method === 'chat' ? `/chat/${booking._id}` : `/call/${booking._id}?type=audio`);
                                        }}
                                        className={`p-4 rounded-xl border-l-4 bg-white shadow-sm transition-all relative cursor-pointer hover:shadow-md ${booking.status === 'completed' ? 'border-l-gray-300 opacity-60 grayscale-[0.3]' : 'border-l-purple-600 ring-1 ring-purple-50'}`}
                                    >
                                        {booking.status !== 'completed' && booking.unreadCount > 0 && (
                                            <div className="absolute top-2 right-2 w-2 h-2 bg-red-600 rounded-full border-2 border-white shadow-sm animate-pulse" />
                                        )}
                                        <div className="flex items-center gap-3">
                                            <Avatar src={booking.user?.avatar} size="md" className={booking.status === 'completed' ? 'opacity-75' : ''} />
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex flex-col">
                                                        <h3 className={`font-bold text-sm flex items-center gap-2 ${booking.status === 'completed' ? 'text-gray-500' : 'text-gray-900'}`}>
                                                            {booking.user?.name}
                                                            {booking.status !== 'completed' && booking.unreadCount > 0 && <span className="text-[10px] bg-red-500 text-white px-1.5 rounded-full font-bold">{booking.unreadCount}</span>}
                                                            {booking.status === 'completed' && <span className="text-[9px] bg-gray-100 text-gray-500 px-1.5 rounded-full font-medium">จบงาน</span>}
                                                        </h3>
                                                    </div>
                                                    <span className="text-[10px] text-gray-400">{format(new Date(booking.createdAt), 'HH:mm', { locale: th })} น.</span>
                                                </div>
                                                <div className={`text-[11px] font-bold mt-0.5 ${booking.status === 'completed' ? 'text-gray-400' : 'text-purple-600'}`}>
                                                    {booking.service} • {booking.duration} นาที
                                                </div>
                                            </div>
                                            <ChevronRight className="w-4 h-4 text-gray-300" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* หมวด 3: แชทแบบตอบคำถาม 1 คำถาม */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
                                <div className="p-1.5 bg-blue-600 rounded-lg shadow-sm"><MessageSquare className="w-4 h-4 text-white" /></div>
                                3. แชทแบบตอบคำถาม 1 คำถาม
                            </h2>
                        </div>
                        {categories.quickQuestions.length === 0 ? (
                            <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-400 text-xs italic">ไม่มีคำถามรอตอบ</div>
                        ) : (
                            <div className="space-y-3">
                                {categories.quickQuestions.map(qq => (
                                    <div
                                        key={qq._id}
                                        onClick={() => navigate(`/chat/${qq.booking?._id || qq.booking}`)}
                                        className={`p-4 rounded-xl border-l-4 bg-white shadow-sm ring-1 ring-blue-50 border-l-blue-600 cursor-pointer hover:shadow-md transition-all relative`}
                                    >
                                        {qq.unreadCount > 0 && <div className="absolute top-2 right-2 w-2 h-2 bg-red-600 rounded-full border-2 border-white shadow-sm animate-pulse" />}
                                        <div className="flex items-center gap-3">
                                            <Avatar src={qq.user?.avatar} size="md" />
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-1">
                                                    <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                                                        {qq.user?.name}
                                                        {qq.unreadCount > 0 && <span className="text-[10px] bg-red-500 text-white px-1.5 rounded-full font-bold">{qq.unreadCount}</span>}
                                                    </h3>
                                                    <Badge variant="warning" className="text-[9px] px-1 h-4">รอตอบ</Badge>
                                                </div>
                                                <p className="text-[11px] text-gray-500 italic line-clamp-1 bg-gray-50 px-2 py-1 rounded">"{qq.questions[0]?.question}"</p>
                                            </div>
                                            <ChevronRight className="w-4 h-4 text-gray-300" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* หมวด 4: แชทแบบบริการพิเศษ */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between border-b border-orange-100 pb-2">
                            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
                                <div className="p-1.5 bg-orange-600 rounded-lg shadow-sm"><Sparkles className="w-4 h-4 text-white" /></div>
                                4. แชทแบบบริการพิเศษ
                            </h2>
                        </div>
                        {categories.specialServices.length === 0 ? (
                            <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-400 text-xs italic">ไม่มีรายงานพิเศษ</div>
                        ) : (
                            <div className="space-y-3">
                                {categories.specialServices.map(booking => (
                                    <div
                                        key={booking._id}
                                        onClick={() => navigate(`/chat/${booking._id}`)}
                                        className="p-4 rounded-xl border-l-4 bg-white shadow-sm ring-1 ring-orange-50 border-l-orange-600 cursor-pointer hover:shadow-md transition-all relative"
                                    >
                                        {booking.unreadCount > 0 && <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse" />}
                                        <div className="flex items-center gap-3">
                                            <Avatar src={booking.user?.avatar} size="md" />
                                            <div className="flex-1">
                                                <div className="flex justify-between">
                                                    <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                                                        {booking.user?.name}
                                                        {booking.unreadCount > 0 && <span className="text-[10px] bg-red-500 text-white px-1.5 rounded-full font-bold">{booking.unreadCount}</span>}
                                                    </h3>
                                                    <span className="text-[10px] text-gray-400">{format(new Date(booking.createdAt), 'HH:mm', { locale: th })} น.</span>
                                                </div>
                                                <div className="text-[11px] text-orange-600 font-black mt-1 uppercase tracking-tight">
                                                    {booking.service}
                                                </div>
                                            </div>
                                            <ChevronRight className="w-4 h-4 text-gray-300" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

// Internal Component for small stats
const StatsCard = ({ icon, label, value, subValue, bg }) => (
    <Card className="p-3 md:p-4 flex items-center gap-3 md:gap-4 hover:shadow-md transition-shadow cursor-default bg-white border-gray-100">
        <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${bg}`}>
            {icon}
        </div>
        <div>
            <p className="text-[10px] md:text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
            <div className="flex items-baseline gap-1">
                <span className="text-lg md:text-xl font-bold text-gray-800">{value}</span>
                <span className="text-[10px] text-gray-400 font-light">{subValue}</span>
            </div>
        </div>
    </Card>
);
