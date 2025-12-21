import React from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useAuth } from '../../contexts/AuthContext';
import {
    Users,
    UserCog,
    DollarSign,
    Calendar,
    Star,
    ChevronRight,
    BookOpen,
    BarChart3,
    Plus,
    ArrowUpRight,
    ArrowDownRight,
    Clock,
    Activity
} from 'lucide-react';

export const AdminDashboard = () => {
    const { user } = useAuth();

    // Mock data
    const stats = [
        {
            label: 'ผู้ใช้ทั้งหมด',
            value: '1,234',
            change: '+12%',
            trend: 'up',
            icon: Users,
            bgColor: 'bg-blue-500',
            chartData: [20, 45, 30, 55, 40, 60, 50]
        },
        {
            label: 'หมอดู',
            value: '56',
            change: '+5%',
            trend: 'up',
            icon: UserCog,
            bgColor: 'bg-purple-500',
            chartData: [30, 25, 40, 35, 50, 45, 55]
        },
        {
            label: 'รายได้',
            value: '฿45,678',
            change: '+23%',
            trend: 'up',
            icon: DollarSign,
            bgColor: 'bg-green-500',
            chartData: [15, 30, 25, 45, 35, 55, 60]
        },
        {
            label: 'การจอง',
            value: '234',
            change: '-3%',
            trend: 'down',
            icon: Calendar,
            bgColor: 'bg-orange-500',
            chartData: [40, 35, 45, 30, 40, 35, 30]
        }
    ];

    const quickActions = [
        { icon: Plus, label: 'เพิ่มหมอดู', gradient: 'from-purple-500 to-pink-500' },
        { icon: BookOpen, label: 'สร้างบทความ', gradient: 'from-blue-500 to-cyan-500' },
        { icon: Users, label: 'จัดการผู้ใช้', gradient: 'from-green-500 to-emerald-500' },
        { icon: BarChart3, label: 'ดูรายงาน', gradient: 'from-orange-500 to-amber-500' }
    ];

    const recentActivities = [
        { id: 1, message: 'ผู้ใช้ใหม่สมัครสมาชิก', user: 'สมชาย ใจดี', time: '5 นาทีที่แล้ว', icon: Users },
        { id: 2, message: 'การจองใหม่', user: 'สมหญิง รักดี', time: '15 นาทีที่แล้ว', icon: Calendar },
        { id: 3, message: 'รีวิวใหม่ 5 ดาว', user: 'ประยุทธ์ มั่นคง', time: '30 นาทีที่แล้ว', icon: Star },
        { id: 4, message: 'ชำระเงินสำเร็จ', user: 'วิภา สุขใจ', time: '1 ชั่วโมงที่แล้ว', icon: DollarSign }
    ];

    return (
        <AdminLayout>
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl shadow-purple-500/20 mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold mb-1">
                            สวัสดี, Admin {user?.name || 'Zerryboy'}! 👋
                        </h2>
                        <p className="text-purple-100">ยินดีต้อนรับกลับสู่ระบบจัดการ</p>
                    </div>
                    <div className="hidden lg:block">
                        <Activity className="w-20 h-20 text-white/20" />
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {stats.map((stat, index) => (
                    <div
                        key={index}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all"
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center shadow-md`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                            <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${stat.trend === 'up' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                }`}>
                                {stat.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                {stat.change}
                            </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                        <p className="text-2xl font-bold text-gray-900 mb-3">{stat.value}</p>

                        {/* Mini Chart */}
                        <div className="flex items-end gap-0.5 h-6">
                            {stat.chartData.map((height, i) => (
                                <div
                                    key={i}
                                    className={`flex-1 ${stat.bgColor} opacity-20 rounded-sm`}
                                    style={{ height: `${height}%` }}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">การดำเนินการด่วน</h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {quickActions.map((action, index) => (
                        <button
                            key={index}
                            className="flex flex-col items-center gap-2.5 p-4 bg-gray-50 hover:bg-gradient-to-br hover:from-purple-50 hover:to-pink-50 rounded-xl transition-all border border-transparent hover:border-purple-200"
                        >
                            <div className={`w-12 h-12 bg-gradient-to-br ${action.gradient} rounded-xl flex items-center justify-center shadow-md`}>
                                <action.icon className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-sm font-medium text-gray-700">{action.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-900">กิจกรรมล่าสุด</h3>
                    <button className="text-sm text-purple-600 hover:text-purple-700 font-semibold flex items-center gap-1">
                        ดูทั้งหมด
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
                <div className="space-y-3">
                    {recentActivities.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                            <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                <activity.icon className="w-4 h-4 text-purple-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-900 text-sm">{activity.message}</p>
                                <p className="text-sm text-gray-600">{activity.user}</p>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                <Clock className="w-3.5 h-3.5" />
                                {activity.time}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
};
