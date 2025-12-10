import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { CreditCard, Smartphone, Wallet, QrCode, ArrowLeft, Lock, CheckCircle } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

export const PaymentPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const booking = location.state?.booking;

    const [paymentMethod, setPaymentMethod] = useState('credit_card');
    const [isProcessing, setIsProcessing] = useState(false);
    const [cardNumber, setCardNumber] = useState('');
    const [cardName, setCardName] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [cvv, setCvv] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');

    useEffect(() => {
        if (!booking) {
            navigate('/my-bookings');
        }
    }, [booking, navigate]);

    const paymentMethods = [
        {
            id: 'credit_card',
            name: 'บัตรเครดิต/เดบิต',
            icon: CreditCard,
            description: 'Visa, Mastercard, JCB'
        },
        {
            id: 'promptpay',
            name: 'PromptPay QR',
            icon: QrCode,
            description: 'สแกนจ่ายผ่านแอปธนาคาร'
        },
        {
            id: 'truemoney',
            name: 'TrueMoney Wallet',
            icon: Wallet,
            description: 'จ่ายผ่าน TrueMoney'
        },
        {
            id: 'mobile_banking',
            name: 'Mobile Banking',
            icon: Smartphone,
            description: 'Internet Banking'
        }
    ];

    const handlePayment = async (e) => {
        e.preventDefault();
        setIsProcessing(true);

        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Mock: 90% success rate
        const isSuccess = Math.random() > 0.1;

        if (isSuccess) {
            // Store payment success in localStorage for demo
            const paymentData = {
                bookingId: booking.id,
                amount: booking.totalPrice,
                method: paymentMethod,
                timestamp: new Date().toISOString(),
                status: 'success'
            };
            localStorage.setItem(`payment_${booking.id}`, JSON.stringify(paymentData));

            navigate('/payment-success', { state: { booking, payment: paymentData } });
        } else {
            navigate('/payment-failed', { state: { booking } });
        }
    };

    if (!booking) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-4 py-6">
                    <Button variant="ghost" onClick={() => navigate(-1)}>
                        <ArrowLeft className="w-5 h-5" />
                        กลับ
                    </Button>
                    <h1 className="text-3xl font-extrabold mt-4">ชำระเงิน</h1>
                    <p className="text-gray-600">เลือกช่องทางการชำระเงินที่สะดวกสำหรับคุณ</p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Payment Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handlePayment} className="space-y-6">
                            {/* Payment Methods */}
                            <Card variant="elevated" padding="lg">
                                <h3 className="text-xl font-bold mb-4">เลือกช่องทางชำระเงิน</h3>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {paymentMethods.map(method => {
                                        const Icon = method.icon;
                                        return (
                                            <button
                                                key={method.id}
                                                type="button"
                                                onClick={() => setPaymentMethod(method.id)}
                                                className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${paymentMethod === method.id
                                                        ? 'border-primary-500 bg-primary-50'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${paymentMethod === method.id
                                                        ? 'bg-primary-500 text-white'
                                                        : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    <Icon className="w-6 h-6" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-semibold">{method.name}</p>
                                                    <p className="text-sm text-gray-600">{method.description}</p>
                                                </div>
                                                {paymentMethod === method.id && (
                                                    <CheckCircle className="w-5 h-5 text-primary-500" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </Card>

                            {/* Payment Details - Credit Card */}
                            {paymentMethod === 'credit_card' && (
                                <Card variant="elevated" padding="lg">
                                    <h3 className="text-xl font-bold mb-4">ข้อมูลบัตร</h3>
                                    <div className="space-y-4">
                                        <Input
                                            label="หมายเลขบัตร"
                                            placeholder="1234 5678 9012 3456"
                                            value={cardNumber}
                                            onChange={(e) => setCardNumber(e.target.value)}
                                            required
                                            maxLength={19}
                                        />
                                        <Input
                                            label="ชื่อบนบัตร"
                                            placeholder="JOHN DOE"
                                            value={cardName}
                                            onChange={(e) => setCardName(e.target.value)}
                                            required
                                        />
                                        <div className="grid grid-cols-2 gap-4">
                                            <Input
                                                label="วันหมดอายุ"
                                                placeholder="MM/YY"
                                                value={expiryDate}
                                                onChange={(e) => setExpiryDate(e.target.value)}
                                                required
                                                maxLength={5}
                                            />
                                            <Input
                                                label="CVV"
                                                placeholder="123"
                                                value={cvv}
                                                onChange={(e) => setCvv(e.target.value)}
                                                required
                                                maxLength={3}
                                                type="password"
                                            />
                                        </div>
                                    </div>
                                </Card>
                            )}

                            {/* Payment Details - PromptPay */}
                            {paymentMethod === 'promptpay' && (
                                <Card variant="elevated" padding="lg">
                                    <h3 className="text-xl font-bold mb-4">สแกน QR Code</h3>
                                    <div className="flex flex-col items-center">
                                        <div className="w-64 h-64 bg-gray-100 rounded-xl flex items-center justify-center mb-4">
                                            <QrCode className="w-48 h-48 text-gray-400" />
                                        </div>
                                        <p className="text-center text-gray-600">
                                            สแกน QR Code นี้ผ่านแอปธนาคารของคุณเพื่อชำระเงิน
                                        </p>
                                        <p className="text-sm text-gray-500 mt-2">
                                            จำนวนเงิน: {formatCurrency(booking.totalPrice)}
                                        </p>
                                    </div>
                                </Card>
                            )}

                            {/* Payment Details - TrueMoney */}
                            {paymentMethod === 'truemoney' && (
                                <Card variant="elevated" padding="lg">
                                    <h3 className="text-xl font-bold mb-4">เบอร์โทรศัพท์</h3>
                                    <Input
                                        label="หมายเลขโทรศัพท์ที่ผูกกับ TrueMoney"
                                        placeholder="0812345678"
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                        required
                                        maxLength={10}
                                    />
                                </Card>
                            )}

                            {/* Payment Details - Mobile Banking */}
                            {paymentMethod === 'mobile_banking' && (
                                <Card variant="elevated" padding="lg">
                                    <h3 className="text-xl font-bold mb-4">เลือกธนาคาร</h3>
                                    <div className="grid grid-cols-3 gap-4">
                                        {['SCB', 'KBANK', 'BBL', 'KTB', 'BAY', 'TMB'].map(bank => (
                                            <button
                                                key={bank}
                                                type="button"
                                                className="p-4 border-2 border-gray-200 rounded-xl hover:border-primary-500 transition font-semibold"
                                            >
                                                {bank}
                                            </button>
                                        ))}
                                    </div>
                                </Card>
                            )}

                            {/* Security Notice */}
                            <div className="flex items-center gap-2 text-sm text-gray-600 p-4 bg-green-50 rounded-xl border border-green-200">
                                <Lock className="w-5 h-5 text-green-600" />
                                <span>การชำระเงินของคุณได้รับการปกป้องด้วยระบบความปลอดภัยระดับสูง</span>
                            </div>

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                size="lg"
                                fullWidth
                                isLoading={isProcessing}
                            >
                                {isProcessing ? 'กำลังดำเนินการ...' : `ชำระเงิน ${formatCurrency(booking.totalPrice)}`}
                            </Button>
                        </form>
                    </div>

                    {/* Order Summary */}
                    <div>
                        <Card variant="elevated" padding="lg" className="sticky top-8">
                            <h3 className="text-xl font-bold mb-6">สรุปการชำระเงิน</h3>
                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">หมอดู:</span>
                                    <span className="font-semibold">{booking.advisorName}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">วันที่:</span>
                                    <span className="font-semibold">{booking.date}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">เวลา:</span>
                                    <span className="font-semibold">{booking.time}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">ระยะเวลา:</span>
                                    <span className="font-semibold">{booking.duration} นาที</span>
                                </div>
                                <div className="border-t-2 border-gray-200 pt-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-lg font-bold">ยอดรวม:</span>
                                        <span className="text-2xl font-extrabold text-primary-600">
                                            {formatCurrency(booking.totalPrice)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
