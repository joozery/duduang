import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../contexts/AuthContext';
import { CreditCard, Wallet, AlertCircle, History, Sparkles, Zap, Star } from 'lucide-react';
import { formatCurrency, formatCredits } from '../../utils/helpers';

export const CreditsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [amount, setAmount] = useState('');

    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paymentHistory, setPaymentHistory] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(true);

    // Initial packages template - prices are fixed, credits/bonus calculated dynamically
    const basePackages = [
        { id: 1, price: 100, icon: Zap, color: 'from-blue-500 to-cyan-400', description: 'สำหรับเริ่มใช้งาน' },
        { id: 2, price: 500, tag: 'ขายดี', icon: Star, color: 'from-purple-500 to-pink-500', popular: true, description: 'แนะนำสำหรับทุกคน' },
        { id: 3, price: 1000, icon: Sparkles, color: 'from-amber-400 to-orange-500', description: 'คุ้มค่ามากยิ่งขึ้น' },
        { id: 4, price: 2000, tag: 'คุ้มที่สุด', icon: Wallet, color: 'from-emerald-500 to-teal-400', special: true, description: 'สำหรับคนใช้งานบ่อย' },
    ];

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                // Fetch settings from API (adjust endpoint if needed, assuming /credit-settings is public or we need to make it public)
                // If the endpoint is protected, this might fail for non-logged in users. 
                // Assuming basic settings are public or user is logged in (useAuth used above).
                const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com/api'}/credit-settings`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                const data = await response.json();
                if (data.success) {
                    setSettings(data.data);
                }
            } catch (error) {
                console.error('Failed to load credit settings', error);
                // Fallback to default
                setSettings({
                    creditsPerBaht: 1,
                    bonusRates: [
                        { minAmount: 500, bonusPercent: 10 },
                        { minAmount: 1000, bonusPercent: 15 },
                        { minAmount: 2000, bonusPercent: 20 }
                    ]
                });
            } finally {
                setLoading(false);
            }
        };

        const fetchPaymentHistory = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com/api'}/payments/history`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                const data = await response.json();
                if (data.success) {
                    // Get last 3 completed payments
                    setPaymentHistory(data.data.filter(p => p.status === 'completed').slice(0, 3));
                }
            } catch (error) {
                console.error('Failed to load payment history', error);
            } finally {
                setLoadingHistory(false);
            }
        };

        fetchSettings();
        fetchPaymentHistory();
    }, []);

    // Calculate dynamic packages
    const packages = basePackages.map(pkg => {
        if (!settings) return { ...pkg, credits: pkg.price, bonus: 0 }; // Fallback

        const baseCredits = Math.floor(pkg.price * settings.creditsPerBaht);

        // Calculate bonus
        let bonusPercent = 0;
        if (settings.bonusRates) {
            // Find highest matching bonus tier
            const tier = settings.bonusRates
                .filter(r => pkg.price >= r.minAmount)
                .sort((a, b) => b.minAmount - a.minAmount)[0];

            if (tier) bonusPercent = tier.bonusPercent;
        }

        const bonusCredits = Math.floor(baseCredits * (bonusPercent / 100));

        return {
            ...pkg,
            credits: baseCredits,
            bonus: bonusCredits
        };
    });

    const handleTopUp = (pkg) => {
        // Strip out non-serializable properties like React Components (icon)
        const { icon, color, ...cleanPkg } = pkg;

        // Navigate to payment with clean data
        navigate('/payment', {
            state: {
                package: { ...cleanPkg, amount: pkg.credits, price: pkg.price },
                type: 'topup'
            }
        });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header / Hero Section */}
            <div className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-10">
                <div className="container mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">กระเป๋าเครดิต</h1>
                        <p className="text-sm text-gray-500">จัดการเครดิตและการชำระเงินของคุณ</p>
                    </div>
                    {/* Compact Balance Display */}
                    <div className="flex items-center gap-4 bg-primary-50 px-4 py-2 rounded-2xl border border-primary-100">
                        <div className="text-right">
                            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">ยอดคงเหลือ</p>
                            <p className="text-xl font-black text-primary-600 leading-none">
                                {formatCurrency(user?.credits || 0)}
                            </p>
                        </div>
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center shadow-lg shadow-primary-500/30 text-white">
                            <Wallet className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 md:px-6 py-8 max-w-6xl">

                {/* Main Grid */}
                <div className="grid lg:grid-cols-3 gap-8">

                    {/* Left Column: Packages */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Package Selection */}
                        <div>
                            <div className="flex items-end justify-between mb-6">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-amber-500" />
                                    เลือกแพ็กเกจสุดคุ้ม
                                </h2>
                                {settings && (
                                    <span className="text-xs font-medium px-2 py-1 bg-green-100 text-green-700 rounded-md">
                                        1 บาท = {settings.creditsPerBaht} เครดิต
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3 md:gap-4">
                                {packages.map(pkg => {
                                    const Icon = pkg.icon;
                                    const totalGet = pkg.credits + pkg.bonus;

                                    return (
                                        <div
                                            key={pkg.id}
                                            onClick={() => handleTopUp(pkg)}
                                            className={`relative group bg-white rounded-xl md:rounded-2xl p-4 md:p-6 cursor-pointer border-2 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden
                                                ${pkg.popular
                                                    ? 'border-primary-500 shadow-md ring-2 md:ring-4 ring-primary-50/50'
                                                    : pkg.special
                                                        ? 'border-emerald-400 shadow-md bg-gradient-to-br from-white to-emerald-50'
                                                        : 'border-white hover:border-gray-200 shadow-sm'
                                                }`}
                                        >
                                            {/* Background Decoration */}
                                            <div className={`absolute -right-4 md:-right-6 -top-4 md:-top-6 w-16 md:w-24 h-16 md:h-24 bg-gradient-to-br ${pkg.color} opacity-10 rounded-full group-hover:scale-150 transition-transform duration-500`} />

                                            {/* Tags */}
                                            {pkg.tag && (
                                                <div className={`absolute top-0 right-0 px-2 md:px-3 py-0.5 md:py-1 text-[10px] md:text-xs font-bold text-white rounded-bl-lg md:rounded-bl-xl shadow-sm
                                                    bg-gradient-to-r ${pkg.color}`}>
                                                    {pkg.tag}
                                                </div>
                                            )}

                                            <div className="relative flex justify-between items-start mb-3 md:mb-4">
                                                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl flex items-center justify-center bg-gradient-to-br ${pkg.color} text-white shadow-lg`}>
                                                    <Icon className="w-5 h-5 md:w-6 md:h-6" />
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-gray-500 text-[10px] md:text-sm font-medium">ราคาจ่าย</p>
                                                    <p className="text-lg md:text-2xl font-bold text-gray-900">฿{pkg.price.toLocaleString()}</p>
                                                </div>
                                            </div>

                                            <div className="space-y-0.5 md:space-y-1 mb-3 md:mb-6">
                                                <div className="flex justify-between items-baseline">
                                                    <span className="text-gray-600 text-[10px] md:text-sm">เครดิตที่จะได้รับ</span>
                                                    <span className="text-base md:text-xl font-bold text-gray-900">{totalGet.toLocaleString()}</span>
                                                </div>
                                                {pkg.bonus > 0 && (
                                                    <div className="flex justify-between items-center text-xs md:text-sm">
                                                        <span className="text-emerald-600 font-medium flex items-center gap-0.5 md:gap-1">
                                                            <Sparkles className="w-2.5 h-2.5 md:w-3 md:h-3" /> โบนัสฟรี
                                                        </span>
                                                        <span className="text-emerald-600 font-bold">+{pkg.bonus}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <Button
                                                fullWidth
                                                variant={pkg.popular || pkg.special ? 'primary' : 'outline'}
                                                className={`font-semibold group-hover:shadow-lg transition-shadow rounded-lg md:rounded-xl py-2 md:py-3 text-xs md:text-sm
                                                    ${pkg.special ? 'bg-gradient-to-r from-emerald-500 to-teal-500 border-none hover:from-emerald-600 hover:to-teal-600' : ''}
                                                `}
                                            >
                                                เลือกแพ็กเกจนี้
                                            </Button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Custom Amount */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-gray-400" />
                                กำหนดจำนวนเงินเอง
                            </h3>
                            <div className="flex flex-col md:flex-row gap-4 items-end">
                                <div className="flex-1 w-full">
                                    <label className="block text-sm font-medium text-gray-600 mb-1">
                                        จำนวนเงินที่ต้องการเติม (บาท)
                                    </label>
                                    <Input
                                        type="number"
                                        placeholder="ระบุจำนวนเงิน"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="h-12 text-lg"
                                        min="1"
                                    />
                                </div>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="h-12 border-2 hover:bg-gray-50 md:w-auto w-full"
                                    onClick={() => navigate('/payment', { state: { amount: parseFloat(amount), type: 'topup' } })}
                                    disabled={!amount || parseFloat(amount) < 50}
                                >
                                    ชำระเงิน
                                    <span className="ml-2 font-bold text-primary-600">
                                        {amount ? `฿${parseInt(amount).toLocaleString()}` : ''}
                                    </span>
                                </Button>
                            </div>
                            {amount && parseFloat(amount) < 50 && (
                                <p className="text-red-500 text-sm mt-2 ml-1">
                                    * ขั้นต่ำ 50 บาท
                                </p>
                            )}

                            {/* Calculation Preview */}
                            {amount && !isNaN(parseFloat(amount)) && parseFloat(amount) > 0 && settings && (
                                <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-300">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600">
                                            <Zap className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">คุณจะได้รับเครดิต</p>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-xl font-bold text-gray-900">
                                                    {(() => {
                                                        const val = parseFloat(amount);
                                                        const base = Math.floor(val * settings.creditsPerBaht);
                                                        let bonusPct = 0;
                                                        if (settings.bonusRates) {
                                                            const tier = settings.bonusRates
                                                                .filter(r => val >= r.minAmount)
                                                                .sort((a, b) => b.minAmount - a.minAmount)[0];
                                                            if (tier) bonusPct = tier.bonusPercent;
                                                        }
                                                        const bonus = Math.floor(base * (bonusPct / 100));
                                                        return (base + bonus).toLocaleString();
                                                    })()}
                                                </span>
                                                <span className="text-sm font-medium text-gray-600">เครดิต</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bonus Badge if applicable */}
                                    {(() => {
                                        const val = parseFloat(amount);
                                        const base = Math.floor(val * settings.creditsPerBaht);
                                        let bonusPct = 0;
                                        if (settings.bonusRates) {
                                            const tier = settings.bonusRates
                                                .filter(r => val >= r.minAmount)
                                                .sort((a, b) => b.minAmount - a.minAmount)[0];
                                            if (tier) bonusPct = tier.bonusPercent;
                                        }
                                        const bonus = Math.floor(base * (bonusPct / 100));

                                        if (bonus > 0) {
                                            return (
                                                <div className="ml-4 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-semibold flex items-center gap-1">
                                                    <Sparkles className="w-3 h-3" />
                                                    แถมฟรี {bonus}
                                                </div>
                                            );
                                        }
                                        return null;
                                    })()}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Sidebar Info */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Benefits/Info Card */}
                        <div className="bg-gradient-to-br from-indigo-900 to-primary-900 text-white rounded-2xl p-6 shadow-lg relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2" />
                            <h3 className="text-lg font-bold mb-4 relative z-10">ทำไมต้องเติมเครดิต?</h3>
                            <ul className="space-y-4 relative z-10 text-primary-50">
                                <li className="flex gap-3">
                                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">1</div>
                                    <span className="text-sm">สะดวก รวดเร็ว ไม่ต้องโอนเงินทุกครั้งที่ดูดวง</span>
                                </li>
                                <li className="flex gap-3">
                                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">2</div>
                                    <span className="text-sm">รับโบนัสเครดิตเพิ่มสูงสุด 20% เมื่อเติมแบบแพ็กเกจ</span>
                                </li>
                                <li className="flex gap-3">
                                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">3</div>
                                    <span className="text-sm">ไม่มีวันหมดอายุ เก็บไว้ใช้ได้ตลอดชีพ</span>
                                </li>
                            </ul>
                        </div>

                        {/* Recent Transactions */}
                        <Card variant="default" padding="md">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-bold text-gray-700">ประวัติล่าสุด</h3>
                                <History className="w-4 h-4 text-gray-400" />
                            </div>
                            {loadingHistory ? (
                                <div className="text-center py-8">
                                    <div className="animate-spin w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full mx-auto"></div>
                                </div>
                            ) : paymentHistory.length > 0 ? (
                                <div className="space-y-3">
                                    {paymentHistory.map((payment) => (
                                        <div key={payment._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                            <div className="flex-1">
                                                <p className="text-sm font-semibold text-gray-900">
                                                    +{payment.credits} เครดิต
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(payment.createdAt).toLocaleDateString('th-TH', {
                                                        day: 'numeric',
                                                        month: 'short',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-bold text-gray-900">฿{payment.amount}</p>
                                                <span className="inline-block px-2 py-0.5 text-xs font-medium text-green-700 bg-green-100 rounded">
                                                    สำเร็จ
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                    <Button variant="link" size="sm" fullWidth className="mt-2 text-primary-600" onClick={() => navigate('/history')}>
                                        ดูประวัติทั้งหมด
                                    </Button>
                                </div>
                            ) : (
                                <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                                    <p className="text-sm text-gray-500">ไม่มีรายการล่าสุด</p>
                                    <Button variant="link" size="sm" className="mt-2 text-primary-600" onClick={() => navigate('/history')}>
                                        ดูประวัติทั้งหมด
                                    </Button>
                                </div>
                            )}
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
