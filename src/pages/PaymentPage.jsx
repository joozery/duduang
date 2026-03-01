
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { CreditCard, Smartphone, Wallet, QrCode, ArrowLeft, Lock, CheckCircle } from 'lucide-react';
import { formatCredits } from '../utils/helpers';

export const PaymentPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const booking = location.state?.booking;
    const broadcast = location.state?.broadcast;
    const pkg = location.state?.package;
    const customAmount = location.state?.amount;

    // Determine payment type
    let paymentType = location.state?.type;
    if (!paymentType) {
        if (booking) paymentType = 'booking';
        else if (broadcast) paymentType = 'broadcast';
        else if (pkg || customAmount) paymentType = 'topup';
    }

    const [paymentMethod, setPaymentMethod] = useState('rabbit_line_pay');
    const [isProcessing, setIsProcessing] = useState(false);
    const [cardNumber, setCardNumber] = useState('');
    const [cardName, setCardName] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [cvv, setCvv] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');

    useEffect(() => {
        if (paymentType === 'booking' && !booking) {
            navigate('/my-bookings');
        } else if (paymentType === 'broadcast' && !broadcast) {
            navigate('/broadcast');
        } else if (paymentType === 'topup' && !pkg && !customAmount) {
            navigate('/credits');
        }
    }, [booking, broadcast, pkg, customAmount, paymentType, navigate]);

    const paymentMethods = [
        {
            id: 'rabbit_line_pay',
            name: 'Rabbit Line Pay',
            icon: Wallet,
            description: 'ชำระง่าย สะดวก รวดเร็ว (Credit Card, PromptPay, Line Pay)'
        }
    ];

    const calculateTotal = () => {
        if (paymentType === 'broadcast') {
            return broadcast.price;
        } else if (paymentType === 'topup') {
            // Handle both 'price' (new) and 'amount' (legacy) fields to be safe
            if (pkg) return pkg.price || pkg.amount;
            return customAmount;
        }
        return booking?.totalPrice || booking?.price || 0; // Handle booking field variations too
    };

    const handlePayment = async (e) => {
        e.preventDefault();
        setIsProcessing(true);

        // Calculate amount
        const amount = calculateTotal();

        if (paymentType === 'topup') {
            // For Topup, we initiate Rabbit Payment
            try {
                // Determine ID (package ID or 'custom')
                const packageId = pkg ? pkg.id : 'custom';

                // Call backend to create payment
                const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com/api'}/payments/create`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({
                        amount: amount,
                        credits: pkg ? (pkg.credits + (pkg.bonus || 0)) : amount,
                        packageId: packageId,
                        paymentMethod: 'rabbit_line_pay'
                    })
                });

                const responseData = await response.json();

                if (!response.ok) {
                    throw new Error(responseData.message || 'Payment creation failed');
                }

                // Handle response structure (some backends wrap in 'data', some don't)
                const paymentUrl = responseData.paymentUrl || (responseData.data && responseData.data.paymentUrl);

                if (paymentUrl) {
                    // Redirect to Rabbit Payment Page
                    window.location.href = paymentUrl;
                    return; // Stop here, browser will redirect
                } else {
                    console.error('API Response:', responseData);
                    throw new Error('No payment URL returned from API');
                }

            } catch (error) {
                console.error('Payment Error:', error);
                alert(`Payment Error: \n${error.message}`); // Show detailed error
                setIsProcessing(false);
                return;
            }
        }

        // Mock success for other types (booking/broadcast) - IF implemented later
        // For now, we only focus on Topup as requested.
        // ... (Keep existing logic for booking/broadcast simulated payment if needed, or remove if Rabbit should handle all)

        // Simulating successful payment for Booking/Broadcast (Legacy code kept for safety, but UI hides other methods)
        await new Promise(resolve => setTimeout(resolve, 2000));

        if (paymentType === 'broadcast') {
            // ... legacy logic
            const paymentData = {
                broadcastId: `broadcast_${Date.now()}`,
                amount: broadcast.price,
                method: paymentMethod,
                timestamp: new Date().toISOString(),
                status: 'success',
                broadcast: broadcast
            };
            localStorage.setItem(`payment_broadcast_${paymentData.broadcastId}`, JSON.stringify(paymentData));

            const existingBroadcasts = JSON.parse(localStorage.getItem('broadcasts') || '[]');
            existingBroadcasts.push({
                id: paymentData.broadcastId,
                ...broadcast,
                createdAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                responseCount: 0,
                isActive: true,
            });
            localStorage.setItem('broadcasts', JSON.stringify(existingBroadcasts));
            navigate('/payment-success', { state: { broadcast, type: 'broadcast', payment: { transactionId: 'TXN-' + Date.now(), method: 'Rabbit Line Pay' } } });
        } else if (paymentType === 'booking') {
            const paymentData = {
                bookingId: booking.id,
                amount: booking.totalPrice,
                method: paymentMethod,
                timestamp: new Date().toISOString(),
                status: 'success'
            };
            localStorage.setItem(`payment_${booking.id}`, JSON.stringify(paymentData));
            navigate('/payment-success', { state: { booking, type: 'booking', payment: { transactionId: 'TXN-' + Date.now(), method: 'Rabbit Line Pay' } } });
        }

        setIsProcessing(false);
    };

    if (paymentType === 'booking' && !booking) return null;
    if (paymentType === 'broadcast' && !broadcast) return null;
    if (paymentType === 'topup' && !pkg && !customAmount) return null;

    // Calculate total price for display
    const totalPrice = calculateTotal();

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-4 py-6">
                    <Button variant="ghost" onClick={() => navigate(-1)}>
                        <ArrowLeft className="w-5 h-5" />
                        กลับ
                    </Button>
                    <h1 className="text-3xl font-extrabold mt-4">
                        {paymentType === 'broadcast' ? 'ชำระเงินเพื่อโพสต์บรอดแคสต์'
                            : paymentType === 'topup' ? 'ชำระเงินเพื่อเติมเครดิต'
                                : 'ชำระเงิน'}
                    </h1>
                    <p className="text-gray-600">ชำระเงินผ่าน Rabbit Line Pay (รองรับ PromptPay, Credit Card, Line Pay)</p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Payment Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handlePayment} className="space-y-6">
                            {/* Payment Methods */}
                            <Card variant="elevated" padding="lg">
                                <h3 className="text-xl font-bold mb-4">ช่องทางชำระเงิน</h3>
                                <div className="grid md:grid-cols-1 gap-4">
                                    {paymentMethods.map(method => {
                                        const Icon = method.icon;
                                        return (
                                            <button
                                                key={method.id}
                                                type="button"
                                                className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left border-primary-500 bg-primary-50`}
                                            >
                                                <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-primary-500 text-white">
                                                    <Icon className="w-6 h-6" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-semibold">{method.name}</p>
                                                    <p className="text-sm text-gray-600">{method.description}</p>
                                                </div>
                                                <CheckCircle className="w-5 h-5 text-primary-500" />
                                            </button>
                                        );
                                    })}
                                </div>
                            </Card>

                            <Button
                                type="submit"
                                variant="primary"
                                className="w-full py-4 text-lg font-bold shadow-xl shadow-primary-500/20"
                                disabled={isProcessing}
                            >
                                {isProcessing ? (
                                    <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        กำลังดำเนินการ...
                                    </div>
                                ) : (
                                    <>
                                        <Lock className="w-5 h-5 mr-2" />
                                        ชำระเงิน {formatCredits(totalPrice)} บาท
                                    </>
                                )}
                            </Button>
                        </form>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <Card variant="elevated" padding="lg" className="sticky top-8">
                            <h3 className="text-xl font-bold mb-6">สรุปรายการ</h3>

                            <div className="space-y-4 mb-6">
                                {paymentType === 'topup' && (
                                    <>
                                        <div className="flex justify-between items-start">
                                            <div className="text-gray-600">รายการ</div>
                                            <div className="font-medium text-right">
                                                {pkg ? pkg.name : 'เติมเครดิต (ระบุเอง)'}
                                            </div>
                                        </div>
                                        {pkg && pkg.bonus > 0 && (
                                            <div className="flex justify-between text-green-600">
                                                <div>โบนัสเครดิต</div>
                                                <div>+{formatCredits(pkg.bonus)}</div>
                                            </div>
                                        )}
                                    </>
                                )}

                                {paymentType === 'booking' && booking && (
                                    <div className="flex justify-between items-start">
                                        <div className="text-gray-600">บริการดูดวง</div>
                                        <div className="font-medium text-right">
                                            {booking.serviceName || 'บริการดูดวง'}
                                        </div>
                                    </div>
                                )}

                                <div className="border-t border-gray-200 my-4" />

                                <div className="flex justify-between items-end">
                                    <div className="text-gray-600 font-medium">ยอดชำระรวม</div>
                                    <div className="text-3xl font-extrabold text-primary-600">
                                        ฿{formatCredits(totalPrice)}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-500 flex gap-3">
                                <Lock className="w-5 h-5 flex-shrink-0" />
                                <p>
                                    การชำระเงินของคุณได้รับการปกป้องด้วยมาตรฐานความปลอดภัยระดับสากล ผ่าน Rabbit Line Pay
                                </p>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
