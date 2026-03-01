import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { CheckCircle, Download, Calendar, Clock, User, CreditCard, Megaphone, Loader2 } from 'lucide-react';
import { formatCredits } from '../utils/helpers';
import { useAuth } from '../contexts/AuthContext';

export const PaymentSuccessPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { booking, broadcast, payment, type } = location.state || {};
    const { refreshUser } = useAuth();

    const [verifying, setVerifying] = useState(true);
    const [verified, setVerified] = useState(false);
    const [paymentData, setPaymentData] = useState(payment);

    // Check if this is a redirect from Rabbit (has transactionId in URL)
    const transactionId = searchParams.get('transactionId');
    const rabbitState = searchParams.get('state');

    useEffect(() => {
        const verifyPayment = async () => {
            if (!transactionId) {
                // No transaction ID, might be old flow or direct navigation
                setVerifying(false);
                setVerified(!!payment);
                return;
            }

            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com/api'}/payments/verify`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({ transactionId })
                });

                const data = await response.json();

                if (data.success) {
                    setPaymentData(data.data);
                    const isCompleted = data.data.status === 'completed' || data.data.status === 'success';
                    setVerified(isCompleted);

                    // Refresh user data to update credits in Navbar
                    if (isCompleted) {
                        await refreshUser();
                    }
                }
            } catch (error) {
                console.error('Verification error:', error);
            } finally {
                setVerifying(false);
            }
        };

        verifyPayment();
    }, [transactionId, refreshUser]);

    if (verifying) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
                <div className="text-center">
                    <Loader2 className="w-16 h-16 text-primary-600 animate-spin mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">กำลังตรวจสอบการชำระเงิน...</h2>
                    <p className="text-gray-600">กรุณารอสักครู่</p>
                </div>
            </div>
        );
    }

    if (!paymentData && !verified) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center p-4">
                <Card className="max-w-md text-center p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">ไม่พบข้อมูลการชำระเงิน</h2>
                    <p className="text-gray-600 mb-6">กรุณาตรวจสอบประวัติการทำรายการของคุณ</p>
                    <Button onClick={() => navigate('/credits')}>กลับไปหน้าเติมเครดิต</Button>
                </Card>
            </div>
        );
    }

    const isBroadcast = type === 'broadcast';
    const isTopup = type === 'topup' || (!type && paymentData && !booking && !broadcast);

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
                    <p className="text-xl text-gray-600">
                        {isTopup
                            ? `เติมเครดิตสำเร็จ ${paymentData?.credits || 0} เครดิต`
                            : isBroadcast
                                ? 'โพสต์บรอดแคสต์ของคุณได้รับการยืนยันแล้ว'
                                : 'การจองของคุณได้รับการยืนยันแล้ว'
                        }
                    </p>
                </div>

                {/* Details */}
                <Card variant="elevated" padding="lg" className="mb-6">
                    <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">
                                {isTopup ? 'หมายเลขคำสั่งซื้อ' : isBroadcast ? 'หมายเลขโพสต์' : 'หมายเลขการจอง'}
                            </p>
                            <p className="text-2xl font-bold text-primary-600">
                                {isTopup
                                    ? paymentData?.orderId
                                    : isBroadcast
                                        ? payment?.broadcastId
                                        : booking?.id
                                }
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-600 mb-1">ยอดชำระ</p>
                            <p className="text-2xl font-bold text-gray-900">
                                {isTopup
                                    ? `฿${paymentData?.amount?.toLocaleString() || 0}`
                                    : formatCredits(payment?.amount || 0)
                                }
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {isTopup ? (
                            <>
                                <div className="flex items-start gap-3">
                                    <CreditCard className="w-5 h-5 text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-600">เครดิตที่ได้รับ</p>
                                        <p className="font-semibold text-lg text-primary-600">{paymentData?.credits?.toLocaleString() || 0} เครดิต</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <CheckCircle className="w-5 h-5 text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-600">สถานะ</p>
                                        <p className="font-semibold text-green-600">ชำระเงินสำเร็จ</p>
                                    </div>
                                </div>
                            </>
                        ) : isBroadcast ? (
                            <>
                                <div className="flex items-start gap-3">
                                    <Megaphone className="w-5 h-5 text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-600">หัวข้อโพสต์</p>
                                        <p className="font-semibold">{broadcast?.title}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-600">ระยะเวลาแสดง</p>
                                        <p className="font-semibold">7 วัน</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-600">หมวดหมู่</p>
                                        <p className="font-semibold">{broadcast?.category}</p>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex items-start gap-3">
                                    <User className="w-5 h-5 text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-600">หมอดู</p>
                                        <p className="font-semibold">{booking?.advisorName}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-600">วันที่นัดหมาย</p>
                                        <p className="font-semibold">{booking?.date}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-600">เวลา</p>
                                        <p className="font-semibold">{booking?.time} ({booking?.duration} นาที)</p>
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="flex items-start gap-3">
                            <CreditCard className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm text-gray-600">ช่องทางชำระเงิน</p>
                                <p className="font-semibold capitalize">
                                    {isTopup ? 'Rabbit Line Pay' : payment?.method?.replace('_', ' ')}
                                </p>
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
                        {isBroadcast ? (
                            <>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2" />
                                    <span>โพสต์ของคุณจะแสดงเป็นเวลา 7 วัน</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2" />
                                    <span>หมอดูสามารถเห็นและตอบกลับโพสต์ของคุณได้</span>
                                </li>
                            </>
                        ) : (
                            <>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2" />
                                    <span>คุณจะได้รับการแจ้งเตือนก่อนเวลานัดหมาย 15 นาที</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2" />
                                    <span>เข้าร่วมการปรึกษาผ่านหน้า "การจองของฉัน"</span>
                                </li>
                            </>
                        )}
                    </ul>
                </Card>

                {/* Actions */}
                <div className="grid md:grid-cols-2 gap-4">
                    <Button variant="outline" onClick={handleDownloadReceipt} className="gap-2">
                        <Download className="w-5 h-5" />
                        ดาวน์โหลดใบเสร็จ
                    </Button>
                    {isBroadcast ? (
                        <Button onClick={() => navigate('/broadcasts')}>
                            ดูบรอดแคสต์ทั้งหมด
                        </Button>
                    ) : (
                        <Button onClick={() => navigate('/my-bookings')}>
                            ดูการจองของฉัน
                        </Button>
                    )}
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
