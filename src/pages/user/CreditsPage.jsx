import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../contexts/AuthContext';
import { CreditCard, Wallet, QrCode, Plus, History } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

export const CreditsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [amount, setAmount] = useState('');
    const [selectedPackage, setSelectedPackage] = useState(null);

    const packages = [
        { id: 1, amount: 100, bonus: 0, label: '฿100' },
        { id: 2, amount: 500, bonus: 50, label: '฿500 + ฿50 ฟรี!' },
        { id: 3, amount: 1000, bonus: 150, label: '฿1,000 + ฿150 ฟรี!' },
        { id: 4, amount: 2000, bonus: 400, label: '฿2,000 + ฿400 ฟรี!' },
    ];

    const handleTopUp = (pkg) => {
        setSelectedPackage(pkg);
        // Navigate to payment
        navigate('/payment', { state: { package: pkg } });
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <h1 className="text-3xl font-extrabold">เติมเครดิต</h1>
                    <p className="text-gray-600">เติมเครดิตเพื่อใช้บริการดูดวง</p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8 max-w-5xl">
                {/* Current Balance */}
                <Card variant="glass" padding="lg" className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 mb-2">เครดิตคงเหลือ</p>
                            <p className="text-5xl font-extrabold text-primary-600">
                                {formatCurrency(user?.credits || 0)}
                            </p>
                        </div>
                        <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-400 rounded-2xl flex items-center justify-center text-white">
                            <Wallet className="w-10 h-10" />
                        </div>
                    </div>
                </Card>

                {/* Packages */}
                <h2 className="text-2xl font-bold mb-6">แพ็กเกจเติมเงิน</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {packages.map(pkg => (
                        <Card
                            key={pkg.id}
                            variant="elevated"
                            padding="lg"
                            hoverable
                            className="text-center cursor-pointer relative"
                            onClick={() => handleTopUp(pkg)}
                        >
                            {pkg.bonus > 0 && (
                                <div className="absolute -top-3 -right-3">
                                    <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                                        โบนัส +{pkg.bonus}฿
                                    </div>
                                </div>
                            )}
                            <div className="mb-4">
                                <p className="text-4xl font-extrabold text-primary-600">
                                    ฿{pkg.amount.toLocaleString()}
                                </p>
                                {pkg.bonus > 0 && (
                                    <p className="text-sm text-gray-600 mt-2">
                                        รับทั้งหมด ฿{(pkg.amount + pkg.bonus).toLocaleString()}
                                    </p>
                                )}
                            </div>
                            <Button fullWidth size="sm">
                                <Plus className="w-4 h-4" />
                                เติมเลย
                            </Button>
                        </Card>
                    ))}
                </div>

                {/* Custom Amount */}
                <Card variant="elevated" padding="lg" className="mb-8">
                    <h3 className="text-xl font-bold mb-4">กำหนดจำนวนเอง</h3>
                    <div className="flex gap-4">
                        <Input
                            type="number"
                            placeholder="ใส่จำนวนเงิน (ขั้นต่ำ 50 บาท)"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            leftIcon={<CreditCard className="w-5 h-5" />}
                        />
                        <Button
                            onClick={() => navigate('/payment', { state: { amount: parseFloat(amount) } })}
                            disabled={!amount || parseFloat(amount) < 50}
                        >
                            ชำระเงิน
                        </Button>
                    </div>
                </Card>

                {/* Payment Methods */}
                <h3 className="text-xl font-bold mb-4">ช่องทางการชำระเงิน</h3>
                <div className="grid md:grid-cols-3 gap-4 mb-8">
                    <Card variant="glass" padding="md" className="text-center">
                        <CreditCard className="w-12 h-12 mx-auto mb-3 text-primary-500" />
                        <p className="font-semibold">บัตรเครดิต/เดบิต</p>
                        <p className="text-sm text-gray-600">Visa, Mastercard</p>
                    </Card>
                    <Card variant="glass" padding="md" className="text-center">
                        <QrCode className="w-12 h-12 mx-auto mb-3 text-primary-500" />
                        <p className="font-semibold">PromptPay QR</p>
                        <p className="text-sm text-gray-600">สแกนจ่ายผ่านแอปธนาคาร</p>
                    </Card>
                    <Card variant="glass" padding="md" className="text-center">
                        <Wallet className="w-12 h-12 mx-auto mb-3 text-primary-500" />
                        <p className="font-semibold">TrueMoney Wallet</p>
                        <p className="text-sm text-gray-600">จ่ายผ่าน TrueMoney</p>
                    </Card>
                </div>

                {/* Transaction History */}
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">ประวัติการเติมเงิน</h3>
                    <Button variant="outline" size="sm">
                        <History className="w-4 h-4" />
                        ดูทั้งหมด
                    </Button>
                </div>
                <Card variant="elevated" padding="lg">
                    <p className="text-center text-gray-500 py-8">ยังไม่มีประวัติการเติมเงิน</p>
                </Card>
            </div>
        </div>
    );
};
