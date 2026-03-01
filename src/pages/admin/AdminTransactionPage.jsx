import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import axiosInstance from '../../services/axios';
import {
    Search,
    Filter,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
    Download
} from 'lucide-react';
import Swal from 'sweetalert2';

export const AdminTransactionPage = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [pagination, setPagination] = useState({
        current: 1,
        pages: 1,
        total: 0
    });

    useEffect(() => {
        fetchTransactions();
    }, [pagination.current, statusFilter]);

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('/payments', {
                params: {
                    page: pagination.current,
                    limit: 10,
                    search: search,
                    status: statusFilter === 'all' ? undefined : statusFilter
                }
            });
            if (response.data.success) {
                setTransactions(response.data.data);
                setPagination(response.data.pagination);
            }
        } catch (error) {
            console.error('Error fetching transactions:', error);
            Swal.fire('Error', 'ไม่สามารถโหลดข้อมูลธุรกรรมได้', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setPagination(prev => ({ ...prev, current: 1 }));
        fetchTransactions();
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'completed':
            case 'success':
                return (
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold flex items-center gap-1 w-fit">
                        <CheckCircle className="w-3 h-3" /> สำเร็จ
                    </span>
                );
            case 'pending':
                return (
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold flex items-center gap-1 w-fit">
                        <Clock className="w-3 h-3" /> รอชำระ
                    </span>
                );
            case 'failed':
            case 'cancelled':
                return (
                    <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold flex items-center gap-1 w-fit">
                        <XCircle className="w-3 h-3" /> ล้มเหลว
                    </span>
                );
            default:
                return (
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold flex items-center gap-1 w-fit">
                        <AlertCircle className="w-3 h-3" /> {status}
                    </span>
                );
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">รายการคำสั่งซื้อ</h1>
                    <p className="text-gray-500">ตรวจสอบประวัติการเติมเงินและธุรกรรมทั้งหมด</p>
                </div>
                <Button className="hidden">
                    <Download className="w-4 h-4 mr-2" /> Export
                </Button>
            </div>

            {/* Filters */}
            <Card className="p-4">
                <div className="flex flex-col md:flex-row gap-4 justify-between">
                    <form onSubmit={handleSearch} className="flex-1 flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="ค้นหา Order ID, ชื่อผู้ใช้, เบอร์โทร..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                        </div>
                        <Button type="submit">ค้นหา</Button>
                    </form>

                    <div className="flex items-center gap-2">
                        <Filter className="w-5 h-5 text-gray-500" />
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPagination(prev => ({ ...prev, current: 1 }));
                            }}
                            className="border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        >
                            <option value="all">ทั้งหมด</option>
                            <option value="completed">สำเร็จ</option>
                            <option value="pending">รอชำระ</option>
                            <option value="failed">ล้มเหลว</option>
                        </select>
                    </div>
                </div>
            </Card>

            {/* Table */}
            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    วันเวลา
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    Order ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    ผู้ใช้
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    จำนวนเครดิต
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    ยอดเงิน
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    สถานะ
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                        กำลังโหลดข้อมูล...
                                    </td>
                                </tr>
                            ) : transactions.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                        ไม่พบข้อมูลธุรกรรม
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((tx) => (
                                    <tr key={tx._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatDate(tx.createdAt)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-purple-600">
                                            {tx.orderId}
                                            {tx.transactionId && (
                                                <div className="text-xs text-gray-400 font-normal">
                                                    Ref: {tx.transactionId}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold mr-3 overflow-hidden">
                                                    {tx.user?.avatar ? (
                                                        <img src={tx.user.avatar} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        (tx.user?.name?.[0] || 'U')
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {tx.user?.name || 'Unknown User'}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {tx.user?.email || tx.user?.phone || '-'}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {tx.credits?.toLocaleString()} Credits
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                            ฿{tx.amount?.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(tx.status)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && transactions.length > 0 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                        <div className="text-sm text-gray-500">
                            แสดงหน้า {pagination.current} จาก {pagination.pages} (ทั้งหมด {pagination.total} รายการ)
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                disabled={pagination.current === 1}
                                onClick={() => setPagination(prev => ({ ...prev, current: prev.current - 1 }))}
                            >
                                ก่อนหน้า
                            </Button>
                            <Button
                                variant="outline"
                                disabled={pagination.current === pagination.pages}
                                onClick={() => setPagination(prev => ({ ...prev, current: prev.current + 1 }))}
                            >
                                ถัดไป
                            </Button>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
};
