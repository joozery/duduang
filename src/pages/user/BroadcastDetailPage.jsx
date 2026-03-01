import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from '../../services/axios';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';
import { Textarea } from '../../components/ui/Textarea';
import {
    Clock,
    MessageSquare,
    AlertCircle,
    CheckCircle,
    ArrowLeft,
    Shield,
    Coins
} from 'lucide-react';

export const BroadcastDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, refreshUser } = useAuth();
    const [broadcast, setBroadcast] = useState(null);
    const [loading, setLoading] = useState(true);
    const [responseMessage, setResponseMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const RESPONSE_PRICE = 10; // ราคาค่าตอบกลับ

    useEffect(() => {
        fetchBroadcastDetail();
    }, [id]);

    const fetchBroadcastDetail = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`/broadcasts/${id}`);
            setBroadcast(response.data.data);
        } catch (error) {
            console.error('Error fetching broadcast:', error);
            setError('ไม่พบข้อมูลรายการประกาศ');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitResponse = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!user) {
            navigate('/login');
            return;
        }

        if (user.role !== 'advisor') {
            setError('เฉพาะหมอดูเท่านั้นที่สามารถตอบกลับได้');
            return;
        }

        if ((user.credits || 0) < RESPONSE_PRICE) {
            if (confirm(`เครดิตของคุณไม่เพียงพอ (ต้องการ ${RESPONSE_PRICE} เครดิต) ต้องการเติมเครดิตหรือไม่?`)) {
                navigate('/credits');
            }
            return;
        }

        if (!confirm(`ยืนยันการส่งข้อความติดต่อ? (หัก ${RESPONSE_PRICE} เครดิต)`)) {
            return;
        }

        try {
            setSubmitting(true);
            const response = await axios.post(`/broadcasts/${id}/responses`, {
                message: responseMessage
            });

            if (response.data.success) {
                setSuccess('ส่งข้อความสำเร็จ!');
                setResponseMessage('');
                // Refresh user credits
                await refreshUser();
                // Refresh broadcast responses
                fetchBroadcastDetail();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'เกิดข้อผิดพลาดในการส่งข้อความ');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    if (!broadcast) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <AlertCircle className="w-16 h-16 text-gray-400 mb-4" />
                <h2 className="text-xl font-bold text-gray-900 mb-4">ไม่พบข้อมูล</h2>
                <Button onClick={() => navigate('/broadcasts')}>กลับหน้ารวมรายการ</Button>
            </div>
        );
    }

    const getDaysRemaining = (expiresAt) => {
        const now = new Date();
        const expires = new Date(expiresAt);
        const diff = expires - now;
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        return days > 0 ? days : 0;
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4 max-w-4xl">
                <Button
                    variant="ghost"
                    className="mb-6 pl-0 hover:bg-transparent"
                    onClick={() => navigate('/broadcasts')}
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    กลับหน้ารวมรายการ
                </Button>

                <div className="grid md:grid-cols-3 gap-6">
                    {/* Left: Content */}
                    <div className="md:col-span-2 space-y-6">
                        <Card className="p-6">
                            <div className="flex items-center gap-4 mb-6">
                                <Avatar
                                    src={broadcast.user?.avatar}
                                    fallback={broadcast.user?.name}
                                    size="lg"
                                />
                                <div>
                                    <h1 className="text-xl font-bold text-gray-900">{broadcast.title}</h1>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                        <span>โดย {broadcast.user?.name || 'ไม่ระบุตัวตน'}</span>
                                        <span>•</span>
                                        <div className="flex items-center gap-1 text-orange-500">
                                            <Clock className="w-4 h-4" />
                                            <span>เหลือเวลา {getDaysRemaining(broadcast.expiresAt)} วัน</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="prose max-w-none text-gray-700 mb-6">
                                <p className="whitespace-pre-line">{broadcast.description}</p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                                    {broadcast.category || 'ทั่วไป'}
                                </span>
                            </div>
                        </Card>

                        {/* Responses List */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <MessageSquare className="w-5 h-5" />
                                การตอบกลับ ({broadcast.responses?.length || 0})
                            </h3>

                            {broadcast.responses?.length > 0 ? (
                                broadcast.responses.map((response, index) => (
                                    <Card key={index} className="p-4 bg-white border-l-4 border-purple-500">
                                        <div className="flex items-start gap-3">
                                            <Avatar
                                                src={response.advisor?.avatar}
                                                fallback={response.advisor?.name}
                                                size="md"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="font-bold text-gray-900">{response.advisor?.name}</span>
                                                    <span className="text-xs text-gray-400">
                                                        {new Date(response.createdAt || Date.now()).toLocaleDateString('th-TH')}
                                                    </span>
                                                </div>
                                                <p className="text-gray-700 text-sm whitespace-pre-line">{response.message}</p>
                                            </div>
                                        </div>
                                    </Card>
                                ))
                            ) : (
                                <p className="text-gray-500 text-center py-8 bg-white rounded-lg border border-dashed">
                                    ยังไม่มีหมอตอบกลับ เป็นคนแรกที่เสนอตัวเลย!
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Right: Action (For Advisors) */}
                    <div className="md:col-span-1">
                        <Card className="p-6 sticky top-24">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">สำหรับหมอดู</h3>

                            {user?.role === 'advisor' ? (
                                <form onSubmit={handleSubmitResponse} className="space-y-4">
                                    <div className="bg-blue-50 p-3 rounded-lg flex items-start gap-2 text-sm text-blue-800">
                                        <Shield className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                        <p>การส่งข้อเสนอจะหัก {RESPONSE_PRICE} เครดิต เพื่อป้องกันสแปมและคัดกรองคุณภาพ</p>
                                    </div>

                                    {error && (
                                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                                            <AlertCircle className="w-4 h-4" />
                                            {error}
                                        </div>
                                    )}

                                    {success && (
                                        <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4" />
                                            {success}
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            ข้อความเสนอตัว
                                        </label>
                                        <Textarea
                                            value={responseMessage}
                                            onChange={(e) => setResponseMessage(e.target.value)}
                                            placeholder="แนะนำตัวสั้นๆ และวิธีการทำนายของคุณ..."
                                            rows={4}
                                            required
                                        />
                                    </div>

                                    <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                                        <span>เครดิตของคุณ:</span>
                                        <span className={`font-bold ${user.credits < RESPONSE_PRICE ? 'text-red-500' : 'text-green-600'}`}>
                                            {user.credits || 0}
                                        </span>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full"
                                        isLoading={submitting}
                                        disabled={success}
                                    >
                                        <Coins className="w-4 h-4 mr-2" />
                                        ส่งข้อเสนอ ({RESPONSE_PRICE} เครดิต)
                                    </Button>
                                </form>
                            ) : (
                                <div className="text-center py-6">
                                    <p className="text-gray-600 mb-4">
                                        เฉพาะหมอดูที่ลงทะเบียนแล้วเท่านั้นที่สามารถตอบกลับได้
                                    </p>
                                    {!user ? (
                                        <Button variant="outline" className="w-full" onClick={() => navigate('/login')}>
                                            เข้าสู่ระบบ
                                        </Button>
                                    ) : (
                                        <Button variant="outline" className="w-full" onClick={() => navigate('/become-advisor')}>
                                            สมัครเป็นหมอดู
                                        </Button>
                                    )}
                                </div>
                            )}
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
