import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axiosInstance from '../../services/axios';
import {
    ArrowLeft, Calendar, DollarSign, CheckCircle, Clock,
    XCircle, Building2, CreditCard, Filter, Search, Download
} from 'lucide-react';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';

export const WithdrawalHistoryPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [withdrawals, setWithdrawals] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, approved, rejected
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadWithdrawals();
    }, []);

    const loadWithdrawals = async () => {
        try {
            setIsLoading(true);
            const response = await axiosInstance.get('/advisors/withdrawals');
            if (response.data.success) {
                setWithdrawals(response.data.data || []);
            }
        } catch (error) {
            console.error('Error loading withdrawals:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: {
                bg: 'bg-yellow-100',
                text: 'text-yellow-700',
                icon: Clock,
                label: 'รอดำเนินการ'
            },
            approved: {
                bg: 'bg-green-100',
                text: 'text-green-700',
                icon: CheckCircle,
                label: 'อนุมัติแล้ว'
            },
            completed: {
                bg: 'bg-blue-100',
                text: 'text-blue-700',
                icon: CheckCircle,
                label: 'โอนเงินแล้ว'
            },
            rejected: {
                bg: 'bg-red-100',
                text: 'text-red-700',
                icon: XCircle,
                label: 'ปฏิเสธ'
            }
        };

        const config = statusConfig[status] || statusConfig.pending;
        const Icon = config.icon;

        return (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text} flex items-center gap-1 w-fit`}>
                <Icon className="w-3 h-3" />
                {config.label}
            </span>
        );
    };

    const filteredWithdrawals = withdrawals
        .filter(w => {
            if (filter === 'all') return true;
            return w.status === filter;
        })
        .filter(w => {
            if (!searchTerm) return true;
            const search = searchTerm.toLowerCase();
            const bank = w.bankAccount || w.bankDetails || {};
            return (
                bank.accountNumber?.includes(searchTerm) ||
                bank.accountName?.toLowerCase().includes(search) ||
                bank.bankName?.toLowerCase().includes(search) ||
                w.amount?.toString().includes(searchTerm) ||
                w.credits?.toString().includes(searchTerm)
            );
        });

    const stats = {
        total: withdrawals.length,
        pending: withdrawals.filter(w => w.status === 'pending').length,
        approved: withdrawals.filter(w => w.status === 'approved' || w.status === 'completed').length,
        rejected: withdrawals.filter(w => w.status === 'rejected').length,
        totalAmount: withdrawals
            .filter(w => w.status === 'approved' || w.status === 'completed')
            .reduce((sum, w) => sum + (w.amount || 0), 0)
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/advisor-dashboard')}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">ประวัติการถอนเงิน</h1>
                            <p className="text-sm text-gray-600">ดูประวัติการถอนเงินทั้งหมดของคุณ</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-500 rounded-lg">
                                <DollarSign className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">ยอดถอนทั้งหมด</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalAmount.toLocaleString()} ฿</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-yellow-500 rounded-lg">
                                <Clock className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">รอดำเนินการ</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-500 rounded-lg">
                                <CheckCircle className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">อนุมัติแล้ว</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-4 border border-red-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-red-500 rounded-lg">
                                <XCircle className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">ปฏิเสธ</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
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
                                placeholder="ค้นหาธนาคาร, เลขบัญชี, ชื่อบัญชี, จำนวนเงิน..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-transparent border-none outline-none text-sm flex-1 text-gray-700"
                            />
                        </div>
                        <div className="flex gap-2">
                            {['all', 'pending', 'approved', 'rejected'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f
                                        ? 'bg-purple-600 text-white'
                                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                                        }`}
                                >
                                    {f === 'all' && 'ทั้งหมด'}
                                    {f === 'pending' && 'รอดำเนินการ'}
                                    {f === 'approved' && 'อนุมัติแล้ว'}
                                    {f === 'rejected' && 'ปฏิเสธ'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Withdrawals List */}
                {isLoading ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 flex flex-col items-center justify-center">
                        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
                    </div>
                ) : filteredWithdrawals.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                        <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">ไม่พบประวัติการถอนเงิน</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">วันที่</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">จำนวนเงิน</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ธนาคาร</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">เลขบัญชี</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">สถานะ</th>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">หมายเหตุ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredWithdrawals.map((withdrawal) => (
                                        <tr key={withdrawal._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Calendar className="w-4 h-4" />
                                                    {format(new Date(withdrawal.createdAt), 'PPP', { locale: th })}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-lg font-bold text-gray-900">
                                                            {withdrawal.amount?.toLocaleString()} THB
                                                        </span>
                                                    </div>
                                                    {withdrawal.credits && (
                                                        <span className="text-xs text-gray-500">
                                                            จาก {withdrawal.credits?.toLocaleString()} เครดิต (เรียกเก็บ 60%)
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Building2 className="w-4 h-4" />
                                                    {withdrawal.bankAccount?.bankName || '-'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <CreditCard className="w-4 h-4" />
                                                    {withdrawal.bankAccount?.accountNumber || '-'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getStatusBadge(withdrawal.status)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-sm text-gray-600 max-w-xs truncate">
                                                    {withdrawal.notes || '-'}
                                                </p>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
