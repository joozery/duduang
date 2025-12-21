import React, { useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Search, Filter, Plus, MoreVertical, Mail, Calendar, CheckCircle, XCircle, Chrome, MessageCircle, FileText } from 'lucide-react';

export const AdminUsersPage = () => {
    const [searchTerm, setSearchTerm] = useState('');

    // Mock data with different registration methods
    const users = [
        {
            id: 1,
            name: 'สมชาย ใจดี',
            email: 'somchai@gmail.com',
            role: 'user',
            status: 'active',
            credits: 100,
            registrationMethod: 'google',
            avatar: null,
            createdAt: '2024-01-15T10:30:00',
            lastLogin: '2024-12-20T14:20:00'
        },
        {
            id: 2,
            name: 'สมหญิง รักดี',
            email: 'somying@gmail.com',
            role: 'user',
            status: 'active',
            credits: 50,
            registrationMethod: 'google',
            avatar: null,
            createdAt: '2024-02-10T09:15:00',
            lastLogin: '2024-12-19T16:45:00'
        },
        {
            id: 3,
            name: 'ประยุทธ์ มั่นคง',
            email: 'prayut@example.com',
            role: 'user',
            status: 'active',
            credits: 200,
            registrationMethod: 'form',
            avatar: null,
            createdAt: '2024-03-05T11:20:00',
            lastLogin: '2024-12-21T08:10:00'
        },
        {
            id: 4,
            name: 'วิภา สุขใจ',
            email: 'wipa@line.me',
            role: 'user',
            status: 'inactive',
            credits: 0,
            registrationMethod: 'line',
            avatar: null,
            createdAt: '2024-04-12T15:40:00',
            lastLogin: '2024-11-30T12:30:00'
        },
        {
            id: 5,
            name: 'ธนา เจริญสุข',
            email: 'thana@gmail.com',
            role: 'user',
            status: 'active',
            credits: 150,
            registrationMethod: 'google',
            avatar: null,
            createdAt: '2024-05-20T13:25:00',
            lastLogin: '2024-12-20T18:50:00'
        },
        {
            id: 6,
            name: 'นภา ดีมาก',
            email: 'napa@example.com',
            role: 'user',
            status: 'active',
            credits: 75,
            registrationMethod: 'form',
            avatar: null,
            createdAt: '2024-06-08T10:10:00',
            lastLogin: '2024-12-21T07:15:00'
        },
        {
            id: 7,
            name: 'ชัยวัฒน์ สมบูรณ์',
            email: 'chaiwat@line.me',
            role: 'user',
            status: 'active',
            credits: 300,
            registrationMethod: 'line',
            avatar: null,
            createdAt: '2024-07-14T14:30:00',
            lastLogin: '2024-12-20T20:40:00'
        },
        {
            id: 8,
            name: 'มาลี ใจงาม',
            email: 'malee@gmail.com',
            role: 'user',
            status: 'active',
            credits: 120,
            registrationMethod: 'google',
            avatar: null,
            createdAt: '2024-08-22T09:45:00',
            lastLogin: '2024-12-21T06:20:00'
        }
    ];

    const filteredUsers = users.filter(user =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getRegistrationIcon = (method) => {
        switch (method) {
            case 'google':
                return <Chrome className="w-4 h-4" />;
            case 'line':
                return <MessageCircle className="w-4 h-4" />;
            case 'form':
                return <FileText className="w-4 h-4" />;
            default:
                return <Mail className="w-4 h-4" />;
        }
    };

    const getRegistrationBadge = (method) => {
        const badges = {
            google: { bg: 'bg-red-100', text: 'text-red-700', label: 'Google' },
            line: { bg: 'bg-green-100', text: 'text-green-700', label: 'LINE' },
            form: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Form' }
        };
        const badge = badges[method] || badges.form;

        return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text} flex items-center gap-1 w-fit`}>
                {getRegistrationIcon(method)}
                {badge.label}
            </span>
        );
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (status) => {
        return status === 'active' ? (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 flex items-center gap-1 w-fit">
                <CheckCircle className="w-3 h-3" />
                ใช้งาน
            </span>
        ) : (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 flex items-center gap-1 w-fit">
                <XCircle className="w-3 h-3" />
                ไม่ใช้งาน
            </span>
        );
    };

    return (
        <AdminLayout>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">จัดการผู้ใช้</h1>
                    <p className="text-gray-600">จัดการข้อมูลผู้ใช้ทั้งหมดในระบบ ({filteredUsers.length} คน)</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/30 transition-all font-medium">
                    <Plus className="w-4 h-4" />
                    <span>เพิ่มผู้ใช้</span>
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500 rounded-lg">
                            <FileText className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">สมัครผ่าน Form</p>
                            <p className="text-2xl font-bold text-gray-900">{users.filter(u => u.registrationMethod === 'form').length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 border border-red-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-500 rounded-lg">
                            <Chrome className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">สมัครผ่าน Google</p>
                            <p className="text-2xl font-bold text-gray-900">{users.filter(u => u.registrationMethod === 'google').length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-500 rounded-lg">
                            <MessageCircle className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">สมัครผ่าน LINE</p>
                            <p className="text-2xl font-bold text-gray-900">{users.filter(u => u.registrationMethod === 'line').length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-500 rounded-lg">
                            <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">ผู้ใช้ที่ใช้งาน</p>
                            <p className="text-2xl font-bold text-gray-900">{users.filter(u => u.status === 'active').length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                        <Search className="w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="ค้นหาผู้ใช้..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none outline-none text-sm flex-1 text-gray-700"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors">
                        <Filter className="w-4 h-4" />
                        <span className="text-sm font-medium">ตัวกรอง</span>
                    </button>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ผู้ใช้</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">อีเมล</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">วิธีสมัคร</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">สถานะ</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">เครดิต</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">เข้าสู่ระบบล่าสุด</th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-semibold">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900">{user.name}</p>
                                                <p className="text-sm text-gray-500">ID: {user.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Mail className="w-4 h-4" />
                                            {user.email}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {getRegistrationBadge(user.registrationMethod)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {getStatusBadge(user.status)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                        ฿{user.credits}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <Calendar className="w-4 h-4" />
                                            {formatDate(user.lastLogin)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                                            <MoreVertical className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
};
