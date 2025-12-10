import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { XCircle, RefreshCw, HelpCircle, Mail } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

export const PaymentFailedPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { booking } = location.state || {};

    if (!booking) {
        return null;
    }

    const handleRetry = () => {
        navigate('/payment', { state: { booking } });
    };

    const handleContactSupport = () => {
        // Mock contact support
        alert('ติดต่อฝ่ายสนับสนุน: info@horoscope.com หรือ 02-123-4567');
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center p-4">
            <div className="max-w-2xl w-full">
                {/* Failed Animation */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-24 h-24 bg-red-100 rounded-full mb-6">
                        <XCircle className="w-16 h-16 text-red-600" />
                    </div>
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-2">การชำระเงินล้มเหลว</h1>
                    <p className="text-xl text-gray-600">ไม่สามารถดำเนินการชำระเงินได้</p>
                </div>

                {/* Error Details */}
                <Card variant="elevated" padding="lg" className="mb-6">
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                        <h3 className="font-bold text-red-900 mb-2">สาเหตุที่อาจเป็นไปได้:</h3>
                        <ul className="space-y-1 text-sm text-red-800">
                            <li>• ข้อมูลบัตรไม่ถูกต้อง</li>
                            <li>• ยอดเงินในบัญชีไม่เพียงพอ</li>
                            <li>• บัตรหมดอายุหรือถูกปิดการใช้งาน</li>
                            <li>• การเชื่อมต่ออินเทอร์เน็ตขัดข้อง</li>
                            <li>• ระบบชำระเงินมีปัญหาชั่วคราว</li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between">
                            <span className="text-gray-600">หมอดู:</span>
                            <span className="font-semibold">{booking.advisorName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">วันที่นัดหมาย:</span>
                            <span className="font-semibold">{booking.date}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">เวลา:</span>
                            <span className="font-semibold">{booking.time}</span>
                        </div>
                        <div className="border-t-2 border-gray-200 pt-4">
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-bold">ยอดที่ต้องชำระ:</span>
                                <span className="text-2xl font-extrabold text-red-600">
                                    {formatCurrency(booking.totalPrice)}
                                </span>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Help Card */}
                <Card variant="glass" padding="lg" className="mb-6">
                    <div className="flex items-start gap-3">
                        <HelpCircle className="w-6 h-6 text-primary-500 flex-shrink-0" />
                        <div>
                            <h3 className="font-bold mb-2">ต้องการความช่วยเหลือ?</h3>
                            <p className="text-sm text-gray-600 mb-3">
                                หากคุณได้รับการหักเงินแล้วแต่ยังได้รับข้อความนี้ กรุณาติดต่อฝ่ายสนับสนุนของเรา
                                เราจะช่วยตรวจสอบและแก้ไขให้คุณโดยเร็วที่สุด
                            </p>
                            <div className="flex items-center gap-2 text-sm">
                                <Mail className="w-4 h-4" />
                                <span>info@horoscope.com</span>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Actions */}
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <Button onClick={handleRetry} className="gap-2">
                        <RefreshCw className="w-5 h-5" />
                        ลองชำระเงินอีกครั้ง
                    </Button>
                    <Button variant="outline" onClick={handleContactSupport}>
                        ติดต่อฝ่ายสนับสนุน
                    </Button>
                </div>

                <div className="text-center">
                    <button
                        onClick={() => navigate('/my-bookings')}
                        className="text-gray-600 hover:text-gray-900 underline"
                    >
                        กลับไปยังการจองของฉัน
                    </button>
                </div>
            </div>
        </div>
    );
};
