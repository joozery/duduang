import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { AdminLayout } from '../../components/admin/AdminLayout';
import axiosInstance from '../../services/axios';
import {
    Users, UserCheck, TrendingUp, DollarSign, Activity, Calendar,
    Filter, RefreshCw, ArrowUpRight, ArrowDownRight, Search, Clock
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';

export const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Filter States
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isFiltering, setIsFiltering] = useState(false);

    useEffect(() => {
        loadStats();
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const response = await axiosInstance.get('/reports/transactions');
            if (response.data.success) {
                setTransactions(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching transactions:', error);
        }
    };

    const loadStats = async (start = '', end = '') => {
        setIsLoading(true);
        try {
            let url = '/reports/summary';
            const params = new URLSearchParams();
            if (start) params.append('startDate', start);
            if (end) params.append('endDate', end);

            if (start || end) {
                url += `?${params.toString()}`;
            }

            const response = await axiosInstance.get(url);
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleApplyFilter = () => {
        if (startDate && endDate) {
            setIsFiltering(true);
            loadStats(startDate, endDate);
        }
    };

    const handleClearFilter = () => {
        setStartDate('');
        setEndDate('');
        setIsFiltering(false);
        loadStats();
    };

    // Dummy data for charts
    const chartData = [
        { name: 'ม.ค.', revenue: 4000, bookings: 24 },
        { name: 'ก.พ.', revenue: 3000, bookings: 13 },
        { name: 'มี.ค.', revenue: 2000, bookings: 58 },
        { name: 'เม.ย.', revenue: 2780, bookings: 39 },
        { name: 'พ.ค.', revenue: 1890, bookings: 48 },
        { name: 'มิ.ย.', revenue: 2390, bookings: 38 },
        { name: 'ก.ค.', revenue: 3490, bookings: 43 },
    ];

    const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042'];

    // Inner Loading State
    if (isLoading && !stats) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-[60vh]">
                    <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            {/* Header Section */}
            <div className="mb-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
                        <p className="text-sm text-gray-500">ภาพรวมระบบและสถิติการใช้งาน</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm" onClick={() => loadStats(startDate, endDate)} disabled={isLoading}>
                            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                            รีเฟรช
                        </Button>
                    </div>
                </div>

                {/* Filters Bar */}
                <div className="flex flex-wrap items-end gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-sm font-medium text-gray-700 mb-1">ตั้งแต่วันที่</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="date"
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-sm"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-sm font-medium text-gray-700 mb-1">ถึงวันที่</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="date"
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-sm"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            onClick={handleApplyFilter}
                            className="bg-purple-600 hover:bg-purple-700 text-white"
                        >
                            <Filter className="w-4 h-4 mr-2" />
                            ปรับข้อมูล
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handleClearFilter}
                        >
                            ล้างฟิลเตอร์
                        </Button>
                    </div>
                </div>
            </div>

            <div className="space-y-8">
                {/* Stats Cards Row 1: Key Metrics */}
                <div className="grid md:grid-cols-4 gap-6">
                    <Card className="p-6 border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500">ผู้ใช้งานทั้งหมด</p>
                                <h3 className="text-3xl font-bold text-gray-800 mt-2">{stats?.userCount?.toLocaleString() || 0}</h3>
                                <div className="flex items-center mt-2 text-sm text-green-600 bg-green-50 px-2 py-1 rounded w-fit">
                                    <ArrowUpRight className="w-4 h-4 mr-1" />
                                    <span>+12%</span>
                                </div>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-xl">
                                <Users className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 border-l-4 border-l-green-500 shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500">รายได้รวม</p>
                                <h3 className="text-3xl font-bold text-gray-800 mt-2">฿{stats?.totalRevenue?.toLocaleString() || 0}</h3>
                                <div className="flex items-center mt-2 text-sm text-green-600 bg-green-50 px-2 py-1 rounded w-fit">
                                    <ArrowUpRight className="w-4 h-4 mr-1" />
                                    <span>+8.2%</span>
                                </div>
                            </div>
                            <div className="p-3 bg-green-50 rounded-xl">
                                <DollarSign className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 border-l-4 border-l-purple-500 shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500">การจองทั้งหมด</p>
                                <h3 className="text-3xl font-bold text-gray-800 mt-2">{stats?.totalBookings?.toLocaleString() || 0}</h3>
                                <div className="flex items-center mt-2 text-sm text-gray-500 bg-gray-50 px-2 py-1 rounded w-fit">
                                    <span>สำเร็จ {stats?.completedBookings || 0}</span>
                                </div>
                            </div>
                            <div className="p-3 bg-purple-50 rounded-xl">
                                <Calendar className="w-6 h-6 text-purple-600" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 border-l-4 border-l-orange-500 shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500">หมอดูออนไลน์</p>
                                <h3 className="text-3xl font-bold text-gray-800 mt-2">{stats?.onlineAdvisorCount || 0}</h3>
                                <div className="flex items-center mt-2 text-sm text-orange-600 bg-orange-50 px-2 py-1 rounded w-fit">
                                    <Activity className="w-4 h-4 mr-1" />
                                    <span>Active</span>
                                </div>
                            </div>
                            <div className="p-3 bg-orange-50 rounded-xl">
                                <UserCheck className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Stats Cards Row 2: Withdrawals */}
                <div className="grid md:grid-cols-4 gap-6">
                    <Card className="p-6 border-l-4 border-l-red-500 shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500">ยอดถอนที่อนุมัติ</p>
                                <h3 className="text-3xl font-bold text-gray-800 mt-2">฿{stats?.totalApprovedWithdrawals?.toLocaleString() || 0}</h3>
                                <div className="flex items-center mt-2 text-sm text-gray-500 bg-gray-50 px-2 py-1 rounded w-fit">
                                    <span>ทั้งหมด {stats?.totalWithdrawalCount || 0} ครั้ง</span>
                                </div>
                            </div>
                            <div className="p-3 bg-red-50 rounded-xl">
                                <DollarSign className="w-6 h-6 text-red-600" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 border-l-4 border-l-yellow-500 shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500">รอการอนุมัติ</p>
                                <h3 className="text-3xl font-bold text-gray-800 mt-2">{stats?.pendingWithdrawals || 0}</h3>
                                <div className="flex items-center mt-2 text-sm text-yellow-600 bg-yellow-50 px-2 py-1 rounded w-fit">
                                    <Activity className="w-4 h-4 mr-1" />
                                    <span>Pending</span>
                                </div>
                            </div>
                            <div className="p-3 bg-yellow-50 rounded-xl">
                                <Clock className="w-6 h-6 text-yellow-600" />
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Charts Section */}
                <div className="grid md:grid-cols-3 gap-6">
                    <Card className="md:col-span-2 p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center">
                                <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
                                แนวโน้มรายได้ (Revenue Trend)
                            </h3>
                            <select className="text-sm border-gray-300 rounded-lg shadow-sm focus:border-purple-300 focus:ring focus:ring-purple-200 focus:ring-opacity-50">
                                <option>6 เดือนล่าสุด</option>
                                <option>ปีนี้</option>
                            </select>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats?.revenueHistory || chartData}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `฿${value}`} />
                                    <Tooltip
                                        formatter={(value) => [`฿${value.toLocaleString()}`, 'รายได้']}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Area type="monotone" dataKey="revenue" stroke="#8884d8" fillOpacity={1} fill="url(#colorRevenue)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card className="p-6 shadow-sm">
                        <h3 className="text-lg font-bold text-gray-800 mb-6">สัดส่วนการจอง (Booking Share)</h3>
                        <div className="h-[300px] w-full flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={[
                                            { name: 'ดูดวงไพ่', value: 400 },
                                            { name: 'โหราศาสตร์', value: 300 },
                                            { name: 'ลายมือ', value: 300 },
                                            { name: 'อื่นๆ', value: 200 },
                                        ]}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Quick Actions & Recent Activity */}
                <div className="grid md:grid-cols-3 gap-6">
                    {/* Action Cards */}
                    <div className="space-y-6">
                        <Card className="p-6 bg-gradient-to-br from-purple-600 to-indigo-700 text-white shadow-lg">
                            <h3 className="text-xl font-bold mb-2">จัดการหมอดู</h3>
                            <p className="text-purple-100 mb-6 text-sm">ตรวจสอบและอนุมัติหมอดูที่สมัครเข้ามาใหม่</p>
                            <div className="flex items-center justify-between">
                                <div>
                                    <span className="text-3xl font-bold">{stats?.pendingApprovals || 0}</span>
                                    <span className="ml-2 text-purple-200 text-sm">รออนุมัติ</span>
                                </div>
                                <Button size="sm" className="bg-white text-purple-700 hover:bg-gray-100 text-gray-900" onClick={() => navigate('/admin/advisors')}>
                                    จัดการเลย
                                </Button>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h3 className="font-bold text-gray-800 mb-4">บริการจัดการ</h3>
                            <div className="space-y-3">
                                <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/admin/specialties')}>
                                    <Activity className="w-4 h-4 mr-2" /> จัดการหมวดหมู่
                                </Button>
                                <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/admin/users')}>
                                    <Users className="w-4 h-4 mr-2" /> จัดการผู้ใช้งาน
                                </Button>
                                <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/admin/bookings')}>
                                    <Calendar className="w-4 h-4 mr-2" /> ดูประวัติการจอง
                                </Button>
                            </div>
                        </Card>
                    </div>

                    {/* Recent Activity List */}
                    <Card className="md:col-span-2 p-6 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-gray-800">กิจกรรมล่าสุด (Recent Activity)</h3>
                            <Button variant="ghost" size="sm" className="text-gray-500">ดูทั้งหมด</Button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-100 text-left">
                                        <th className="pb-3 text-sm font-semibold text-gray-500 pl-4">รายการ</th>
                                        <th className="pb-3 text-sm font-semibold text-gray-500">สถานะ</th>
                                        <th className="pb-3 text-sm font-semibold text-gray-500">วันที่</th>
                                        <th className="pb-3 text-sm font-semibold text-gray-500">จำนวนเงิน</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {transactions.length > 0 ? (
                                        transactions.map((transaction) => (
                                            <tr key={transaction._id} className="hover:bg-gray-50/50 transition-colors border-b border-gray-50 last:border-0">
                                                <td className="py-4 pl-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-green-100 text-green-600">
                                                            <DollarSign className="w-4 h-4" />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">ชำระเงินสำเร็จ</p>
                                                            <p className="text-xs text-gray-500">{transaction.user?.email || 'N/A'}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4">
                                                    <Badge variant="success" className="rounded-md">
                                                        Completed
                                                    </Badge>
                                                </td>
                                                <td className="py-4 text-gray-500">
                                                    {new Date(transaction.createdAt).toLocaleString('th-TH')}
                                                </td>
                                                <td className="py-4 font-medium text-gray-900">฿{transaction.amount?.toLocaleString()}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="py-8 text-center text-gray-500">
                                                ยังไม่มีรายการธุรกรรม
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
};

