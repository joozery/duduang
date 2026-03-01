import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Video, X, User, Clock } from 'lucide-react';
import Swal from 'sweetalert2';
import axiosInstance from '../../services/axios';
import { connectSocket } from '../../services/socket';

export const IncomingCallNotification = ({ booking, onAccept, onReject }) => {
    const navigate = useNavigate();
    const [timeLeft, setTimeLeft] = useState(60); // 60 seconds to answer (System timeout is also 1 min)

    useEffect(() => {
        if (!booking) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    handleReject();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [booking]);

    const handleAccept = async () => {
        try {
            const callType = booking.method === 'phone' ? 'audio' : 'video';
            const callUrl = `/call/${booking._id}?type=${callType}`;

            // ต้อง await ก่อน navigate — ถ้า navigate ก่อนแล้ว user กด "จบการสนทนา"
            // ทันที isAnswered จะยังเป็น false → booking ถูก cancel → หมอดูไม่ได้เงิน
            await axiosInstance.put(`/bookings/${booking._id}`, {
                status: 'in-progress',
                isAnswered: true
            });

            navigate(callUrl);

            if (onAccept) {
                onAccept(booking);
            }
        } catch (error) {
            console.error('Error accepting call:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: 'ไม่สามารถรับสายได้ กรุณาลองใหม่อีกครั้ง'
            });
        }
    };

    const handleReject = async () => {
        try {
            // ส่ง socket event วางสายไปหา user ทันที (ก่อน API เพื่อ UX เร็ว)
            const socket = connectSocket();
            socket.emit('reject-call', { bookingId: booking._id });

            // Cancel booking ใน DB
            await axiosInstance.put(`/bookings/${booking._id}`, {
                status: 'cancelled',
                cancelReason: 'หมอดูปฏิเสธการโทร'
            });

            if (onReject) {
                onReject(booking);
            }
        } catch (error) {
            console.error('Error rejecting call:', error);
        }
    };

    if (!booking) return null;

    const userName = booking.user?.name || 'ลูกค้า';
    const userAvatar = booking.user?.avatar;
    const callType = booking.method === 'phone' ? 'audio' : 'video';

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-pulse">
                <div className="text-center mb-6">
                    <div className="relative inline-block mb-4">
                        {userAvatar ? (
                            <img
                                src={userAvatar}
                                alt={userName}
                                className="w-24 h-24 rounded-full object-cover border-4 border-purple-500"
                            />
                        ) : (
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-purple-500">
                                {userName.charAt(0)}
                            </div>
                        )}
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center">
                            {callType === 'video' ? (
                                <Video className="w-4 h-4 text-white" />
                            ) : (
                                <Phone className="w-4 h-4 text-white" />
                            )}
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {callType === 'video' ? 'วิดีโอคอล' : 'โทรเสียง'} เข้ามา
                    </h3>
                    <p className="text-lg text-gray-600 mb-1">{userName}</p>
                    <p className="text-sm text-gray-500">ต้องการติดต่อกับคุณ</p>
                </div>

                <div className="bg-purple-50 rounded-xl p-4 mb-6">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">ราคา:</span>
                        <span className="font-bold text-gray-900">{booking.price} บาท</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">ระยะเวลา:</span>
                        <span className="font-bold text-gray-900">{booking.duration} นาที</span>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-2 mb-6">
                    <div className="flex items-center gap-2 text-red-600">
                        <Clock className="w-5 h-5" />
                        <span className="text-lg font-bold">{timeLeft} วินาที</span>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={handleReject}
                        className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors flex items-center justify-center gap-2"
                    >
                        <X className="w-5 h-5" />
                        ปฏิเสธ
                    </button>
                    <button
                        onClick={handleAccept}
                        className="flex-1 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/30 transition-all flex items-center justify-center gap-2"
                    >
                        {callType === 'video' ? (
                            <Video className="w-5 h-5" />
                        ) : (
                            <Phone className="w-5 h-5" />
                        )}
                        รับสาย
                    </button>
                </div>
            </div>
        </div>
    );
};

