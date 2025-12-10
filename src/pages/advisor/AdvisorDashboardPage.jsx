import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { DollarSign, Users, Star, TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

export const AdvisorDashboardPage = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const data = await api.getAdvisorStats(user?.id);
            setStats(data);
        } catch (error) {
            console.error('Error loading stats:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return <div className="flex items-center justify-center min-h-screen">
            <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
        </div>;
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <h1 className="text-3xl font-extrabold">Dashboard หมอดู</h1>
                    <p className="text-gray-600">ยินดีต้อนรับ, {user?.name}</p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {/* Stats Cards */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <Card variant="elevated" padding="lg">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-400 rounded-xl flex items-center justify-center text-white">
                                <DollarSign className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">รายได้รวม</p>
                                <p className="text-2xl font-extrabold">{formatCurrency(stats?.totalEarnings || 0)}</p>
                            </div>
                        </div>
                    </Card>

                    <Card variant="elevated" padding="lg">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-400 rounded-xl flex items-center justify-center text-white">
                                <Users className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">คำปรึกษาทั้งหมด</p>
                                <p className="text-2xl font-extrabold">{stats?.completedSessions || 0}</p>
                            </div>
                        </div>
                    </Card>

                    <Card variant="elevated" padding="lg">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-400 rounded-xl flex items-center justify-center text-white">
                                <Star className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">คะแนนเฉลี่ย</p>
                                <p className="text-2xl font-extrabold">{stats?.averageRating?.toFixed(1) || 0}</p>
                            </div>
                        </div>
                    </Card>

                    <Card variant="elevated" padding="lg">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-400 rounded-xl flex items-center justify-center text-white">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">เดือนนี้</p>
                                <p className="text-2xl font-extrabold">{formatCurrency(stats?.thisMonthEarnings || 0)}</p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Quick Actions */}
                <div className="grid md:grid-cols-3 gap-6">
                    <Card variant="elevated" padding="lg" hoverable className="cursor-pointer">
                        <h3 className="text-lg font-bold mb-2">นัดหมายวันนี้</h3>
                        <p className="text-4xl font-extrabold text-primary-600">{stats?.upcomingBookings || 0}</p>
                        <p className="text-gray-600 text-sm mt-2">รายการที่กำลังมาถึง</p>
                    </Card>

                    <Card variant="elevated" padding="lg" hoverable className="cursor-pointer">
                        <h3 className="text-lg font-bold mb-2">รีวิวทั้งหมด</h3>
                        <p className="text-4xl font-extrabold text-primary-600">{stats?.totalReviews || 0}</p>
                        <p className="text-gray-600 text-sm mt-2">จากลูกค้าของคุณ</p>
                    </Card>

                    <Card variant="glass" padding="lg">
                        <h3 className="text-lg font-bold mb-2">จัดการตารางเวลา</h3>
                        <p className="text-gray-600 text-sm mb-4">ตั้งค่าเวลาที่สะดวก</p>
                        <button className="text-primary-600 font-semibold hover:underline">ตั้งค่า →</button>
                    </Card>
                </div>
            </div>
        </div>
    );
};
