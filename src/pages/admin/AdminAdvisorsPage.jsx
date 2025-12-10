import React, { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { CheckCircle, XCircle, Eye, Clock } from 'lucide-react';

export const AdminAdvisorsPage = () => {
    const [advisors, setAdvisors] = useState([
        { id: 1, name: 'อ.ธนพล', email: 'advisor1@email.com', status: 'approved', rating: 4.8, appliedAt: '2024-01-10' },
        { id: 2, name: 'อ.สมศรี', email: 'advisor2@email.com', status: 'pending', rating: 0, appliedAt: '2024-03-15' },
        { id: 3, name: 'อ.วิชัย', email: 'advisor3@email.com', status: 'pending', rating: 0, appliedAt: '2024-03-18' },
    ]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <h1 className="text-3xl font-extrabold">จัดการหมอดู</h1>
                    <p className="text-gray-600">อนุมัติและจัดการบัญชีหมอดู</p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {/* Stats */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <Card variant="glass" padding="lg">
                        <p className="text-gray-600 mb-2">หมอดูทั้งหมด</p>
                        <p className="text-4xl font-extrabold text-primary-600">48</p>
                    </Card>
                    <Card variant="glass" padding="lg">
                        <p className="text-gray-600 mb-2">รออนุมัติ</p>
                        <p className="text-4xl font-extrabold text-orange-600">2</p>
                    </Card>
                    <Card variant="glass" padding="lg">
                        <p className="text-gray-600 mb-2">อนุมัติแล้ว</p>
                        <p className="text-4xl font-extrabold text-green-600">46</p>
                    </Card>
                </div>

                {/* Advisors Table */}
                <Card variant="elevated" padding="none">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold">หมอดู</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold">สถานะ</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold">คะแนน</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold">วันที่สมัคร</th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold">การจัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {advisors.map(advisor => (
                                    <tr key={advisor.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar fallback={advisor.name} size="sm" />
                                                <div>
                                                    <p className="font-semibold">{advisor.name}</p>
                                                    <p className="text-sm text-gray-600">{advisor.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant={advisor.status === 'approved' ? 'success' : 'warning'}>
                                                {advisor.status === 'approved' ? 'อนุมัติแล้ว' : 'รออนุมัติ'}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            {advisor.rating > 0 ? (
                                                <span className="font-semibold">⭐ {advisor.rating}</span>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {new Date(advisor.appliedAt).toLocaleDateString('th-TH')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button size="sm" variant="ghost">
                                                    <Eye className="w-4 h-4" />
                                                    ดูข้อมูล
                                                </Button>
                                                {advisor.status === 'pending' && (
                                                    <>
                                                        <Button size="sm" variant="primary">
                                                            <CheckCircle className="w-4 h-4" />
                                                            อนุมัติ
                                                        </Button>
                                                        <Button size="sm" variant="danger">
                                                            <XCircle className="w-4 h-4" />
                                                            ปฏิเสธ
                                                        </Button>
                                                    </>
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
