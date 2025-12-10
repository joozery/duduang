import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { CheckCircle, Download, Calendar, Clock, User, CreditCard } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

export const PaymentSuccessPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { booking, payment } = location.state || {};

    if (!booking || !payment) {
        return null;
    }

    const handleDownloadReceipt = () => {
        // Mock download receipt
        alert('ใบเสร็จจะถูกส่งไปยังอีเมลของคุณ');
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center p-4">
            <div className="max-w-2xl w-full">
                {/* Success Animation */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6">
                        <CheckCircle className="w-16 h-16 text-green-600" />
                    </div>
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-2">ชำระเงินสำเร็จ!</h1>
                    <p className="text-xl text-gray-600">การจองของคุณได้รับการยืนยันแล้ว</p>
                </div>

                {/* Booking Details */}
                <Card variant="elevated" padding="lg" className="mb-6">
                    <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">หมายเลขการจอง</p>
                            <p className="text-2xl font-bold text-primary-600">#{booking.id}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-600 mb-1">ยอดชำระ</p>
                            <p className="text-2xl font-bold text-gray-900">{formatCurrency(payment.amount)}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <User className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm text-gray-600">หมอดู</p>
                                <p className="font-semibold">{booking.advisorName}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm text-gray-600">วันที่นัดหมาย</p>
                                <p className="font-semibold">{booking.date}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm text-gray-600">เวลา</p>
                                <p className="font-semibold">{booking.time} ({booking.duration} นาที)</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <CreditCard className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm text-gray-600">ช่องทางชำระเงิน</p>
                                <p className="font-semibold capitalize">{payment.method.replace('_', ' ')}</p>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Next Steps */}
                <Card variant="glass" padding="lg" className="mb-6">
                    <h3 className="font-bold mb-3">ขั้นตอนถัดไป</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                        <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2" />
                            <span>ใบเสร็จจะถูกส่งไปยังอีเมลของคุณ</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2" />
                            <span>คุณจะได้รับการแจ้งเตือนก่อนเวลานัดหมาย 15 นาที</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2" />
                            <span>เข้าร่วมการปรึกษาผ่านหน้า "การจองของฉัน"</span>
                        </li>
                    </ul>
                </Card>

                {/* Actions */}
                <div className="grid md:grid-cols-2 gap-4">
                    <Button variant="outline" onClick={handleDownloadReceipt} className="gap-2">
                        <Download className="w-5 h-5" />
                        ดาวน์โหลดใบเสร็จ
                    </Button>
                    <Button onClick={() => navigate('/my-bookings')}>
                        ดูการจองของฉัน
                    </Button>
                </div>

                <div className="text-center mt-6">
                    <button
                        onClick={() => navigate('/')}
                        className="text-gray-600 hover:text-gray-900 underline"
                    >
                        กลับหน้าแรก
                    </button>
                </div>
            </div>
        </div>
    );
};
