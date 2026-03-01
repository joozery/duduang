import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Avatar } from '../../components/ui/Avatar';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { DayPicker } from 'react-day-picker';
import { format, addDays, setHours, setMinutes } from 'date-fns';
import { th } from 'date-fns/locale';
import { ArrowLeft, Calendar, Clock, CreditCard } from 'lucide-react';
import { formatCredits } from '../../utils/helpers';
import 'react-day-picker/dist/style.css';

export const BookingPage = () => {
    const { advisorId } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();

    const [advisor, setAdvisor] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTime, setSelectedTime] = useState(null);
    const [duration, setDuration] = useState(60);
    const [note, setNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const timeSlots = [
        '09:00', '10:00', '11:00', '12:00',
        '13:00', '14:00', '15:00', '16:00',
        '17:00', '18:00', '19:00', '20:00'
    ];

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        loadAdvisor();
    }, [advisorId, isAuthenticated]);

    const loadAdvisor = async () => {
        const data = await api.getAdvisorById(advisorId);
        setAdvisor(data);
    };

    const calculateTotal = () => {
        if (!advisor) return 0;
        // Calculate credits based on duration (pricePerSession is in credits)
        const creditsPerMinute = (advisor.pricePerSession || 0) / 30; // Assuming 30 min base session
        return Math.ceil(duration * creditsPerMinute);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedDate || !selectedTime) {
            alert('กรุณาเลือกวันและเวลา');
            return;
        }

        setIsSubmitting(true);
        try {
            const [hours, minutes] = selectedTime.split(':').map(Number);
            const bookingDate = setMinutes(setHours(selectedDate, hours), minutes);

            // Mock booking creation
            const newBooking = {
                id: Date.now().toString(),
                userId: user.id,
                advisorId: advisor.id,
                advisorName: advisor.name,
                scheduledAt: bookingDate.toISOString(),
                date: format(selectedDate, 'PPP', { locale: th }),
                time: selectedTime,
                duration,
                totalPrice: calculateTotal(),
                notes: note,
                status: 'pending_payment'
            };

            // Redirect to payment page
            navigate('/payment', { state: { booking: newBooking } });
        } catch (error) {
            alert('เกิดข้อผิดพลาด กรุณาลองใหม่');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!advisor) {
        return <div className="min-h-screen flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
        </div>;
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <Button variant="ghost" onClick={() => navigate(`/advisor/${advisorId}`)}>
                        <ArrowLeft className="w-5 h-5" />
                        กลับ
                    </Button>
                    <h1 className="text-3xl font-extrabold mt-4">จองคิวดูดวง</h1>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                <div className="grid lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Advisor Info */}
                            <Card variant="elevated" padding="lg">
                                <div className="flex items-center gap-4 mb-6">
                                    <Avatar src={advisor.avatar} alt={advisor.name} size="lg" />
                                    <div>
                                        <h3 className="text-xl font-bold">{advisor.name}</h3>
                                        <p className="text-gray-600">{formatCredits(advisor.pricePerSession || 0)}/ครั้ง</p>
                                    </div>
                                </div>
                            </Card>

                            {/* Date Selection */}
                            <Card variant="elevated" padding="lg">
                                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                                    <Calendar className="w-6 h-6" />
                                    เลือกวันที่
                                </h3>
                                <DayPicker
                                    mode="single"
                                    selected={selectedDate}
                                    onSelect={setSelectedDate}
                                    disabled={{ before: new Date() }}
                                    locale={th}
                                    className="border-0"
                                />
                            </Card>

                            {/* Time Selection */}
                            {selectedDate && (
                                <Card variant="elevated" padding="lg">
                                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                                        <Clock className="w-6 h-6" />
                                        เลือกเวลา
                                    </h3>
                                    <div className="grid grid-cols-4 gap-3">
                                        {timeSlots.map(time => (
                                            <Button
                                                key={time}
                                                type="button"
                                                variant={selectedTime === time ? 'primary' : 'outline'}
                                                onClick={() => setSelectedTime(time)}
                                                size="sm"
                                            >
                                                {time}
                                            </Button>
                                        ))}
                                    </div>
                                </Card>
                            )}

                            {/* Duration */}
                            {selectedTime && (
                                <Card variant="elevated" padding="lg">
                                    <h3 className="text-xl font-bold mb-4">ระยะเวลา</h3>
                                    <div className="grid grid-cols-3 gap-3">
                                        {[30, 60, 90, 120].map(mins => (
                                            <Button
                                                key={mins}
                                                type="button"
                                                variant={duration === mins ? 'primary' : 'outline'}
                                                onClick={() => setDuration(mins)}
                                            >
                                                {mins} นาที
                                            </Button>
                                        ))}
                                    </div>
                                </Card>
                            )}

                            {/* Note */}
                            <Card variant="elevated" padding="lg">
                                <Textarea
                                    label="หมายเหตุ (ถ้ามี)"
                                    placeholder="บอกหมอดูเกี่ยวกับสิ่งที่คุณต้องการปรึกษา..."
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    rows={4}
                                />
                            </Card>

                            <Button
                                type="submit"
                                size="lg"
                                fullWidth
                                isLoading={isSubmitting}
                                disabled={!selectedDate || !selectedTime}
                            >
                                ยืนยันการจอง
                            </Button>
                        </form>
                    </div>

                    {/* Summary */}
                    <div>
                        <Card variant="elevated" padding="lg" className="sticky top-8">
                            <h3 className="text-xl font-bold mb-6">สรุปการจอง</h3>
                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">วันที่:</span>
                                    <span className="font-semibold">
                                        {selectedDate ? format(selectedDate, 'PPP', { locale: th }) : '-'}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">เวลา:</span>
                                    <span className="font-semibold">{selectedTime || '-'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">ระยะเวลา:</span>
                                    <span className="font-semibold">{duration} นาที</span>
                                </div>
                                <div className="border-t-2 border-gray-200 pt-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-lg font-bold">ยอดรวม:</span>
                                        <span className="text-2xl font-extrabold text-primary-600">
                                            {formatCredits(calculateTotal())}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600 p-3 bg-purple-50 rounded-lg">
                                <CreditCard className="w-5 h-5" />
                                <span>ชำระเงินหลังจากยืนยันการจอง</span>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
