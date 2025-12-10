import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Clock, X, MessageCircle, CreditCard } from 'lucide-react';
import { api } from '../../services/api';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { formatCurrency } from '../../utils/helpers';

export const MyBookingsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, upcoming, past, cancelled

    useEffect(() => {
        loadBookings();
    }, []);

    const loadBookings = async () => {
        setIsLoading(true);
        try {
            const data = await api.getBookings(user?.id);
            setBookings(data);
        } catch (error) {
            console.error('Error loading bookings:', error);
        } finally {
            setIsLoading(false);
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

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <h1 className="text-3xl font-extrabold">การจองของฉัน</h1>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {/* Filters */}
                <div className="flex gap-3 mb-8">
                    {['all', 'upcoming', 'past', 'cancelled'].map(f => (
                        <Button
                            key={f}
                            variant={filter === f ? 'primary' : 'outline'}
                            size="sm"
                            onClick={() => setFilter(f)}
                        >
                            {f === 'all' && 'ทั้งหมด'}
                            {f === 'upcoming' && 'กำลังมาถึง'}
                            {f === 'past' && 'เสร็จสิ้นแล้ว'}
                            {f === 'cancelled' && 'ยกเลิกแล้ว'}
                        </Button>
                    ))}
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <Card variant="elevated" padding="lg" className="text-center py-12">
                        <p className="text-gray-500 mb-4">ยังไม่มีการจอง</p>
                        <Button onClick={() => navigate('/advisors')}>ค้นหาหมอดู</Button>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {filteredBookings.map(booking => (
                            <Card key={booking.id} variant="elevated" padding="lg" hoverable>
                                <div className="flex flex-col md:flex-row gap-6">
                                    <Avatar
                                        src={booking.advisor?.avatar}
                                        alt={booking.advisor?.name}
                                        size="lg"
                                    />
                                    <div className="flex-1">
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <h3 className="text-xl font-bold mb-1">{booking.advisor?.name}</h3>
                                                <Badge variant={getStatusVariant(booking.status)}>
                                                    {getStatusText(booking.status)}
                                                </Badge>
                                            </div>
                                            <p className="text-2xl font-bold text-primary-600">
                                                {formatCurrency(booking.totalPrice)}
                                            </p>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-3 text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-5 h-5" />
                                                <span>{format(new Date(booking.scheduledAt), 'PPP', { locale: th })}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-5 h-5" />
                                                <span>{format(new Date(booking.scheduledAt), 'p', { locale: th })} ({booking.duration} นาที)</span>
                                            </div>
                                        </div>

                                        {booking.notes && (
                                            <p className="mt-3 text-gray-600 text-sm">{booking.notes}</p>
                                        )}

                                        <div className="flex gap-3 mt-4">
                                            {booking.status === 'pending_payment' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => navigate('/payment', {
                                                        state: {
                                                            booking: {
                                                                ...booking,
                                                                advisorName: booking.advisor?.name,
                                                                date: format(new Date(booking.scheduledAt), 'PPP', { locale: th }),
                                                                time: format(new Date(booking.scheduledAt), 'p', { locale: th })
                                                            }
                                                        }
                                                    })}
                                                    className="gap-2"
                                                >
                                                    <CreditCard className="w-4 h-4" />
                                                    ชำระเงินเลย
                                                </Button>
                                            )}
                                            {booking.status === 'confirmed' && (
                                                <>
                                                    <Button size="sm" onClick={() => navigate(`/call/${booking.id}`)}>
                                                        <MessageCircle className="w-4 h-4" />
                                                        เข้าร่วมวิดีโอคอล
                                                    </Button>
                                                    <Button size="sm" variant="outline" onClick={() => navigate(`/chat/${booking.id}`)}>
                                                        💬 แชท
                                                    </Button>
                                                </>
                                            )}
                                            {booking.status === 'completed' && (
                                                <Button size="sm" variant="outline" onClick={() => navigate(`/review/${booking.id}`)}>
                                                    เขียนรีวิว
                                                </Button>
                                            )}
                                            {(booking.status === 'pending' || booking.status === 'confirmed') && (
                                                <Button size="sm" variant="danger">
                                                    <X className="w-4 h-4" />
                                                    ยกเลิก
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
