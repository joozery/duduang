import React, { useState } from 'react';
import { Search, Filter, MoreVertical, Edit, Trash2, Ban, CheckCircle } from 'lucide-react';

export const AdminUsers = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // Mock data
    const users = [
        { id: 1, name: 'สมชาย ใจดี', email: 'somchai@example.com', role: 'user', status: 'active', credits: 500, joinedDate: '2024-01-15' },
        { id: 2, name: 'สมหญิง รักดี', email: 'somying@example.com', role: 'user', status: 'active', credits: 1200, joinedDate: '2024-02-20' },
        { id: 3, name: 'ประยุทธ์ ดูดวง', email: 'prayut@example.com', role: 'advisor', status: 'active', credits: 0, joinedDate: '2024-01-10' },
        { id: 4, name: 'วิภา หมอดู', email: 'wipa@example.com', role: 'advisor', status: 'inactive', credits: 0, joinedDate: '2024-03-05' },
    ];

    const getRoleBadge = (role) => {
        const styles = {
            user: 'bg-blue-50 text-blue-700',
            advisor: 'bg-purple-50 text-purple-700',
            admin: 'bg-red-50 text-red-700'
        };
        const labels = {
            user: 'ผู้ใช้',
            advisor: 'หมอดู',
            admin: 'ผู้ดูแล'
        };
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[role]}`}>
                {labels[role]}
            </span>
        );
    };

    const getStatusBadge = (status) => {
        return status === 'active' ? (
            <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-semibold flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                ใช้งาน
            </span>
        ) : (
            <span className="px-3 py-1 bg-gray-50 text-gray-700 rounded-full text-xs font-semibold flex items-center gap-1">
                <Ban className="w-3 h-3" />
                ระงับ
            </span>
        );
    };

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">จัดการผู้ใช้</h1>
                <p className="text-gray-600">จัดการข้อมูลผู้ใช้และหมอดูในระบบ</p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Search */}
                    <div className="md:col-span-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="ค้นหาชื่อ, อีเมล..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Status Filter */}
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none bg-white"
                        >
                            <option value="all">ทั้งหมด</option>
                            <option value="active">ใช้งาน</option>
                            <option value="inactive">ระงับ</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    ผู้ใช้
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    บทบาท
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    สถานะ
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    เครดิต
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    วันที่สมัคร
                                </th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                    จัดการ
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-semibold">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900">{user.name}</p>
                                                <p className="text-sm text-gray-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {getRoleBadge(user.role)}
                                    </td>
                                    <td className="px-6 py-4">
                                        {getStatusBadge(user.status)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="font-semibold text-gray-900">
                                            {user.credits > 0 ? `฿${user.credits}` : '-'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {new Date(user.joinedDate).toLocaleDateString('th-TH')}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                            <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                                                <MoreVertical className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                    <p className="text-sm text-gray-600">
                        แสดง 1-4 จาก 4 รายการ
                    </p>
                    <div className="flex gap-2">
                        <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50" disabled>
                            ก่อนหน้า
                        </button>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50" disabled>
                            ถัดไป
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
