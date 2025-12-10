import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { api } from '../../services/api';
import { Users, UserCheck, TrendingUp, DollarSign } from 'lucide-react';

export const AdminDashboardPage = () => {
    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const data = await api.getDashboardStats();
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
                    <h1 className="text-3xl font-extrabold">Admin Dashboard</h1>
                    <p className="text-gray-600">ภาพรวมระบบ</p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {/* Stats Grid */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <Card variant="elevated" padding="lg">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-400 rounded-xl flex items-center justify-center text-white">
                                <Users className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">ผู้ใช้ทั้งหมด</p>
                                <p className="text-3xl font-extrabold">{stats?.totalUsers?.toLocaleString()}</p>
                            </div>
                        </div>
                    </Card>

                    <Card variant="elevated" padding="lg">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-400 rounded-xl flex items-center justify-center text-white">
                                <UserCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">หมอดูทั้งหมด</p>
                                <p className="text-3xl font-extrabold">{stats?.totalAdvisors}</p>
                            </div>
                        </div>
                    </Card>

                    <Card variant="elevated" padding="lg">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-400 rounded-xl flex items-center justify-center text-white">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">การจองทั้งหมด</p>
                                <p className="text-3xl font-extrabold">{stats?.totalBookings?.toLocaleString()}</p>
                            </div>
                        </div>
                    </Card>

                    <Card variant="elevated" padding="lg">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-400 rounded-xl flex items-center justify-center text-white">
                                <DollarSign className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">รายได้รวม</p>
                                <p className="text-2xl font-extrabold">฿{(stats?.totalRevenue || 0).toLocaleString()}</p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Quick Actions */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <Card variant="elevated" padding="lg">
                        <h3 className="text-lg font-bold mb-4">รออนุมัติ</h3>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-4xl font-extrabold text-orange-600">{stats?.pendingApprovals}</p>
                                <p className="text-gray-600 text-sm">หมอดูรออนุมัติ</p>
                            </div>
                            <Button size="sm">ดูรายการ</Button>
                        </div>
                    </Card>

                    <Card variant="elevated" padding="lg">
                        <h3 className="text-lg font-bold mb-4">การจองที่ใช้งานอยู่</h3>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-4xl font-extrabold text-green-600">{stats?.activeBookings}</p>
                                <p className="text-gray-600 text-sm">การจองปัจจุบัน</p>
                            </div>
                            <Button size="sm" variant="outline">ดูทั้งหมด</Button>
                        </div>
                    </Card>

                    <Card variant="glass" padding="lg">
                        <h3 className="text-lg font-bold mb-2">จัดการหมวดหมู่</h3>
                        <p className="text-gray-600 text-sm mb-4">เพิ่ม แก้ไข หมวดหมู่การดูดวง</p>
                        <Button size="sm" variant="outline">จัดการ</Button>
                    </Card>
                </div>

                {/* Recent Activity */}
                <Card variant="elevated" padding="lg">
                    <h2 className="text-xl font-bold mb-6">กิจกรรมล่าสุด</h2>
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="flex items-center justify-between border-b border-gray-200 pb-4 last:border-0">
                                <div className="flex items-center gap-4">
                                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                                    <div>
                                        <p className="font-semibold">ผู้ใช้ใหม่สมัครสมาชิก</p>
                                        <p className="text-sm text-gray-600">2 นาทีที่แล้ว</p>
                                    </div>
                                </div>
                                <Badge variant="success">New User</Badge>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
};
