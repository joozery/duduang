import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import axios from '../../services/axios';
import {
    DollarSign,
    CreditCard,
    TrendingUp,
    Activity,
    Calendar
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';

export const AdminReportsPage = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/reports/summary');
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching reports:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">รายการสรุปยอดรายได้</h1>

            {/* Summary Cards */}
            <div className="grid md:grid-cols-3 gap-6">
                <Card className="p-6 bg-gradient-to-br from-purple-600 to-indigo-600 text-white">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-white/20 rounded-lg">
                            <DollarSign className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-purple-100 text-sm">อัปเดตล่าสุด</span>
                    </div>
                    <p className="text-purple-100 text-sm mb-1">ยอดเติมเครดิตรวมทั้งหมด</p>
                    <h2 className="text-3xl font-bold">฿{(stats?.totalRevenue || 0).toLocaleString()}</h2>
                    <div className="mt-4 text-sm text-purple-200">
                        จากทั้งหมด {(stats?.totalTransactions || 0).toLocaleString()} รายการ
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                            <Activity className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                    <p className="text-gray-500 text-sm mb-1">มูลค่าการใช้งานจริง</p>
                    <h2 className="text-3xl font-bold text-gray-900">{(stats?.totalUsageValue || 0).toLocaleString()} <span className="text-sm font-normal text-gray-500">เครดิต</span></h2>
                    <div className="mt-4 text-sm text-gray-500">
                        จากการดูดวง {(stats?.totalBookings || 0).toLocaleString()} ครั้ง
                    </div>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <CreditCard className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                    <p className="text-gray-500 text-sm mb-1">เครดิตคงค้างในระบบ</p>
                    <h2 className="text-3xl font-bold text-gray-900">{(stats?.totalOutstandingCredits || 0).toLocaleString()} <span className="text-sm font-normal text-gray-500">เครดิต</span></h2>
                    <div className="mt-4 text-xs text-gray-400">
                        (Liability ที่ต้องรับผิดชอบ)
                    </div>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-purple-600" />
                        แนวโน้มรายได้ (6 เดือนล่าสุด)
                    </h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats?.monthlyStats || []}>
                                <defs>
                                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip formatter={(value) => `฿${value.toLocaleString()}`} />
                                <Area type="monotone" dataKey="amount" stroke="#8884d8" fillOpacity={1} fill="url(#colorAmount)" name="รายได้" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Additional Stats can be added here */}
                <Card className="p-6 flex flex-col justify-center items-center text-center">
                    <div className="p-4 bg-gray-50 rounded-full mb-4">
                        <Calendar className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">รายงานเพิ่มเติมเร็วๆ นี้</h3>
                    <p className="text-gray-500">
                        ระบบกำลังเก็บรวบรวมข้อมูลเพื่อวิเคราะห์เชิงลึก<br />
                        เช่น ช่วงเวลายอดนิยม และหมอดูที่มีรายได้สูงสุด
                    </p>
                </Card>
            </div>
        </div>
    );
};
