import React, { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Search, Filter, CheckCircle, XCircle, Clock, Eye } from 'lucide-react';

export const AdminUsersPage = () => {
    const [users, setUsers] = useState([
        { id: 1, name: 'สมชาย ใจดี', email: 'somchai@email.com', role: 'user', status: 'active', joinedAt: '2024-01-15' },
        { id: 2, name: 'สมหญิง รักดี', email: 'somying@email.com', role: 'user', status: 'active', joinedAt: '2024-02-20' },
        { id: 3, name: 'อ.ธนพล', email: 'advisor@email.com', role: 'advisor', status: 'active', joinedAt: '2024-01-10' },
    ]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <h1 className="text-3xl font-extrabold">จัดการผู้ใช้งาน</h1>
                    <p className="text-gray-600">ดูและจัดการบัญชีผู้ใช้ทั้งหมด</p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {/* Filters */}
                <Card variant="elevated" padding="lg" className="mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <input
                                type="text"
                                placeholder="ค้นหาชื่อ หรืออีเมล..."
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none"
                            />
                        </div>
                        <select className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none">
                            <option value="">ทุกบทบาท</option>
                            <option value="user">ผู้ใช้</option>
                            <option value="advisor">หมอดู</option>
                            <option value="admin">แอดมิน</option>
                        </select>
                        <select className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none">
                            <option value="">ทุกสถานะ</option>
                            <option value="active">ใช้งานอยู่</option>
                            <option value="suspended">ระงับ</option>
                        </select>
                    </div>
                </Card>

                {/* Users Table */}
                <Card variant="elevated" padding="none">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold">ผู้ใช้</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold">อีเมล</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold">บทบาท</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold">สถานะ</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold">วันที่สมัคร</th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold">การจัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {users.map(user => (
                                    <tr key={user.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar fallback={user.name} size="sm" />
                                                <span className="font-semibold">{user.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                                        <td className="px-6 py-4">
                                            <Badge variant={user.role === 'advisor' ? 'primary' : 'secondary'}>
                                                {user.role === 'user' && 'ผู้ใช้'}
                                                {user.role === 'advisor' && 'หมอดู'}
                                                {user.role === 'admin' && 'แอดมิน'}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant={user.status === 'active' ? 'success' : 'danger'}>
                                                {user.status === 'active' ? 'ใช้งานอยู่' : 'ระงับ'}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {new Date(user.joinedAt).toLocaleDateString('th-TH')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button size="sm" variant="ghost">
                                                    <Eye className="w-4 h-4" />
                                                </Button>
                                                {user.status === 'active' ? (
                                                    <Button size="sm" variant="danger">
                                                        <XCircle className="w-4 h-4" />
                                                        ระงับ
                                                    </Button>
                                                ) : (
                                                    <Button size="sm" variant="primary">
                                                        <CheckCircle className="w-4 h-4" />
                                                        เปิดใช้งาน
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};
