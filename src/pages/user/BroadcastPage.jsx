import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { useAuth } from '../../contexts/AuthContext';
import {
    Megaphone,
    DollarSign,
    AlertCircle,
    CheckCircle,
    Clock,
    Users,
    MessageSquare
} from 'lucide-react';
import { formatCredits, formatCurrency } from '../../utils/helpers';
import axios from '../../services/axios';

const BROADCAST_PRICE = 50; // ราคาโพสต์บรอดแคสต์

export const BroadcastPage = () => {
    const { user, isAuthenticated, refreshUser } = useAuth();
    const navigate = useNavigate();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const categories = [
        { value: 'tarot', label: 'ไพ่ยิปซี' },
        { value: 'astrology', label: 'โหราศาสตร์' },
        { value: 'numerology', label: 'เลขศาสตร์' },
        { value: 'palmistry', label: 'ดูลายมือ' },
        { value: 'crystalball', label: 'แก้วโบกเต้า' },
        { value: 'general', label: 'ทั่วไป' },
    ];

    // ตรวจสอบว่าผู้ใช้ล็อกอินหรือไม่
    React.useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login', { state: { returnTo: '/broadcast' } });
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim() || !description.trim()) {
            alert('กรุณากรอกข้อมูลให้ครบถ้วน');
            return;
        }

        if (!category) {
            alert('กรุณาเลือกหมวดหมู่');
            return;
        }

        // ตรวจสอบเครดิต
        if ((user?.credits || 0) < BROADCAST_PRICE) {
            alert(`เครดิตของคุณไม่เพียงพอ ต้องการ ${BROADCAST_PRICE} เครดิต แต่คุณมี ${user?.credits || 0} เครดิต`);
            navigate('/credits');
            return;
        }

        setIsSubmitting(true);

        try {
            // สร้าง Broadcast และหักเครดิต
            const response = await axios.post('/broadcasts', {
                title: title.trim(),
                description: description.trim(),
                category,
                durationDays: 7
            });

            if (response.data.success) {
                // Refresh user data to update credits in Navbar
                await refreshUser();
                alert('โพสต์บรอดแคสต์สำเร็จ! หักเครดิต ' + BROADCAST_PRICE + ' เครดิตแล้ว');
                navigate('/broadcasts');
            }
        } catch (error) {
            console.error('Broadcast error:', error);
            alert(error.response?.data?.message || 'เกิดข้อผิดพลาดในการโพสต์');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50 py-8">
            <div className="container mx-auto px-4 max-w-4xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-4">
                        <Megaphone className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
                        โพสต์หาหมอดู
                    </h1>
                    <p className="text-gray-600 text-lg">
                        แชร์คำถามของคุณและให้หมอดูตอบกลับ
                    </p>
                </div>

                {/* Price Notice */}
                <Card variant="elevated" padding="lg" className="mb-6 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
                    <div className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                            <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                                <DollarSign className="w-6 h-6 text-white" />
                            </div>
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-900 mb-1">
                                ค่าธรรมเนียมการโพสต์
                            </h3>
                            <p className="text-gray-700 mb-2">
                                ใช้เครดิต <span className="text-2xl font-extrabold text-purple-600">
                                    {formatCredits(BROADCAST_PRICE)}
                                </span> เพื่อโพสต์บรอดแคสต์ของคุณ
                            </p>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>โพสต์จะแสดงเป็นเวลา 7 วัน</span>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <Card variant="elevated" padding="lg" className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">รายละเอียดโพสต์</h2>

                        <div className="space-y-6">
                            {/* Title */}
                            <div>
                                <Input
                                    label="หัวข้อโพสต์"
                                    placeholder="เช่น ต้องการหาหมอดูดูดวงเรื่องงาน"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                    maxLength={100}
                                />
                                <p className="text-sm text-gray-500 mt-1">
                                    {title.length}/100 ตัวอักษร
                                </p>
                            </div>

                            {/* Category */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    หมวดหมู่
                                </label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.value}
                                            type="button"
                                            onClick={() => setCategory(cat.value)}
                                            className={`p-4 rounded-xl border-2 transition-all text-left ${category === cat.value
                                                ? 'border-purple-500 bg-purple-50 text-purple-700'
                                                : 'border-gray-200 hover:border-gray-300 text-gray-700'
                                                }`}
                                        >
                                            <span className="font-semibold">{cat.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <Textarea
                                    label="รายละเอียดคำถาม"
                                    placeholder="อธิบายคำถามหรือสิ่งที่คุณต้องการให้หมอดูช่วยดู..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    required
                                    rows={6}
                                    maxLength={500}
                                />
                                <p className="text-sm text-gray-500 mt-1">
                                    {description.length}/500 ตัวอักษร
                                </p>
                            </div>
                        </div>
                    </Card>

                    {/* Info Cards */}
                    <div className="grid md:grid-cols-3 gap-4 mb-6">
                        <Card variant="elevated" padding="md" className="text-center">
                            <Clock className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                            <h3 className="font-semibold text-gray-900 mb-1">แสดง 7 วัน</h3>
                            <p className="text-sm text-gray-600">โพสต์ของคุณจะแสดงเป็นเวลา 7 วัน</p>
                        </Card>
                        <Card variant="elevated" padding="md" className="text-center">
                            <Users className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                            <h3 className="font-semibold text-gray-900 mb-1">หมอดูหลายคน</h3>
                            <p className="text-sm text-gray-600">หมอดูหลายคนจะเห็นโพสต์ของคุณ</p>
                        </Card>
                        <Card variant="elevated" padding="md" className="text-center">
                            <MessageSquare className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                            <h3 className="font-semibold text-gray-900 mb-1">ตอบกลับได้</h3>
                            <p className="text-sm text-gray-600">หมอดูสามารถตอบกลับและติดต่อคุณได้</p>
                        </Card>
                    </div>

                    {/* Warning */}
                    <Card variant="elevated" padding="md" className="mb-6 bg-yellow-50 border-yellow-200">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                            <div>
                                <h3 className="font-semibold text-yellow-900 mb-1">ข้อควรระวัง</h3>
                                <ul className="text-sm text-yellow-800 space-y-1">
                                    <li>• โพสต์จะไม่สามารถแก้ไขได้หลังจากชำระเงินแล้ว</li>
                                    <li>• กรุณาตรวจสอบข้อมูลให้ถูกต้องก่อนชำระเงิน</li>
                                    <li>• เงินที่ชำระแล้วจะไม่สามารถคืนได้</li>
                                </ul>
                            </div>
                        </div>
                    </Card>

                    {/* Submit Button */}
                    <div className="flex gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            onClick={() => navigate(-1)}
                            className="flex-1"
                        >
                            ยกเลิก
                        </Button>
                        <Button
                            type="submit"
                            size="lg"
                            isLoading={isSubmitting}
                            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                        >
                            {isSubmitting ? 'กำลังดำเนินการ...' : `ใช้ ${formatCredits(BROADCAST_PRICE)} เพื่อโพสต์`}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

