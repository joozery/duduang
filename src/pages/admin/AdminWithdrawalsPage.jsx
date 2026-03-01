import React, { useState, useEffect } from 'react';
import axiosApi from '../../services/axios';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
    Search,
    Filter,
    CheckCircle,
    XCircle,
    Clock,
    DollarSign,
    MoreVertical,
    FileText,
    CreditCard
} from 'lucide-react';
import Swal from 'sweetalert2';

export const AdminWithdrawalsPage = () => {
    const [withdrawals, setWithdrawals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('pending'); // pending, approved, rejected, all
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchWithdrawals();
    }, [filterStatus]);

    const fetchWithdrawals = async () => {
        try {
            setLoading(true);
            const params = filterStatus !== 'all' ? { status: filterStatus } : {};
            const { data } = await axiosApi.get('/withdrawals', { params });
            setWithdrawals(data.data);
        } catch (error) {
            console.error('Error fetching withdrawals:', error);
            Swal.fire('Error', 'ไม่สามารถดึงข้อมูลรายการถอนเงินได้', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id, amount, netAmount) => {
        const displayNet = netAmount || Math.floor(amount * 0.6);
        const result = await Swal.fire({
            title: 'ยืนยันการอนุมัติ?',
            html: `ต้องการยืนยันการโอนเงินจำนวน <b>${displayNet.toLocaleString()} บาท</b><br/><small>(หักจาก ${amount.toLocaleString()} เครดิต)</small>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#10B981',
            cancelButtonColor: '#d33',
            confirmButtonText: 'ยืนยัน, โอนแล้ว!',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                // Here we could add logic to upload slip, but for now simple approve
                await axiosApi.put(`/withdrawals/${id}/approve`);
                Swal.fire('Approved!', 'อนุมัติรายการเรียบร้อยแล้ว', 'success');
                fetchWithdrawals();
            } catch (error) {
                console.error('Error approving:', error);
                Swal.fire('Error', 'เกิดข้อผิดพลาดในการอนุมัติ', 'error');
            }
        }
    };

    const handleReject = async (id) => {
        const { value: reason } = await Swal.fire({
            title: 'ระบุเหตุผลที่ปฏิเสธ',
            input: 'text',
            inputLabel: 'เหตุผล',
            inputPlaceholder: 'เช่น ข้อมูลบัญชีไม่ถูกต้อง',
            showCancelButton: true,
            inputValidator: (value) => {
                if (!value) {
                    return 'กรุณาระบุเหตุผล!';
                }
            }
        });

        if (reason) {
            try {
                await axiosApi.put(`/withdrawals/${id}/reject`, { reason });
                Swal.fire('Rejected!', 'ปฏิเสธรายการและคืนเครดิตเรียบร้อยแล้ว', 'success');
                fetchWithdrawals();
            } catch (error) {
                console.error('Error rejecting:', error);
                Swal.fire('Error', 'เกิดข้อผิดพลาดในการปฏิเสธ', 'error');
            }
        }
    };

    const viewIdCard = (imageUrl) => {
        if (!imageUrl) return;
        Swal.fire({
            title: 'รูปบัตรประชาชน',
            imageUrl: imageUrl,
            imageAlt: 'ID Card',
            width: 600,
            padding: '1em',
            confirmButtonText: 'ปิด',
            confirmButtonColor: '#9333ea',
            showCloseButton: true,
        });
    };

    const viewSelfie = (imageUrl) => {
        if (!imageUrl) return;
        Swal.fire({
            title: 'รูปถ่ายคู่กับบัตรประชาชน (Selfie)',
            imageUrl: imageUrl,
            imageAlt: 'Selfie with ID Card',
            width: 600,
            padding: '1em',
            confirmButtonText: 'ปิด',
            confirmButtonColor: '#9333ea',
            showCloseButton: true,
        });
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'pending':
                return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold flex items-center gap-1"><Clock className="w-3 h-3" /> รอตรวจสอบ</span>;
            case 'approved':
                return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold flex items-center gap-1"><CheckCircle className="w-3 h-3" /> โอนแล้ว</span>;
            case 'rejected':
                return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold flex items-center gap-1"><XCircle className="w-3 h-3" /> ปฏิเสธ</span>;
            default:
                return status;
        }
    };

    return (
        <AdminLayout>
            <div className="p-6 bg-gray-50 min-h-screen">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">รายการแจ้งถอนเงิน</h1>
                        <p className="text-gray-500">ตรวจสอบและอนุมัติการถอนเงินของหมอดู</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
                    {['pending', 'approved', 'rejected', 'all'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${filterStatus === status
                                ? 'bg-purple-600 text-white shadow-md'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                                }`}
                        >
                            {status === 'pending' && 'รอตรวจสอบ'}
                            {status === 'approved' && 'อนุมัติแล้ว'}
                            {status === 'rejected' && 'ปฏิเสธแล้ว'}
                            {status === 'all' && 'ทั้งหมด'}
                        </button>
                    ))}
                </div>

                {/* Search Box */}
                <div className="mb-6 bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                        <Search className="w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="ค้นหาชื่อหมอดู, อีเมล, เลขบัญชี, ชื่อบัญชี..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none outline-none text-sm flex-1 text-gray-700"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase">วันที่แจ้ง</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase">หมอดู</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase">ข้อมูลบัญชี</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-right">จำนวนเงิน</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-center">สถานะ</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan="6" className="p-8 text-center text-gray-500">กำลังโหลด...</td></tr>
                                ) : (() => {
                                    const filteredWithdrawals = withdrawals.filter(item => {
                                        if (!searchTerm) return true;
                                        const search = searchTerm.toLowerCase();
                                        return (
                                            item.advisor?.displayName?.toLowerCase().includes(search) ||
                                            item.advisor?.user?.email?.toLowerCase().includes(search) ||
                                            item.bankDetails?.accountNumber?.includes(search) ||
                                            item.bankDetails?.accountName?.toLowerCase().includes(search)
                                        );
                                    });

                                    if (filteredWithdrawals.length === 0) {
                                        return <tr><td colSpan="6" className="p-8 text-center text-gray-500">ไม่พบรายการ</td></tr>;
                                    }

                                    return filteredWithdrawals.map((item) => (
                                        <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4 text-sm text-gray-600">
                                                {new Date(item.createdAt).toLocaleString('th-TH')}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                                                        {item.advisor?.displayName?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{item.advisor?.displayName}</p>
                                                        <p className="text-xs text-gray-500">{item.advisor?.user?.email}</p>
                                                        <p className="text-[10px] text-gray-400">คงเหลือ: {item.advisor?.user?.credits?.toLocaleString()} เครดิต</p>
                                                        <div className="mt-2 flex flex-col gap-1.5 text-[10px]">
                                                            {item.advisor?.idCardUrl ? (
                                                                <button
                                                                    onClick={() => viewIdCard(item.advisor.idCardUrl)}
                                                                    className="w-fit px-2 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 rounded font-medium flex items-center gap-1 transition-colors"
                                                                >
                                                                    <FileText className="w-3 h-3" /> ดูรูปบัตรประชาชน
                                                                </button>
                                                            ) : (
                                                                <span className="text-gray-400 italic flex items-center gap-1">
                                                                    <XCircle className="w-3 h-3" /> ไม่พบรูปบัตรประชาชน
                                                                </span>
                                                            )}

                                                            {item.advisor?.selfieWithIdCardUrl ? (
                                                                <button
                                                                    onClick={() => viewSelfie(item.advisor.selfieWithIdCardUrl)}
                                                                    className="w-fit px-2 py-1 bg-green-50 text-green-600 hover:bg-green-100 border border-green-200 rounded font-medium flex items-center gap-1 transition-colors"
                                                                >
                                                                    <FileText className="w-3 h-3" /> ดูรูปถ่ายคู่กับบัตร (Selfie)
                                                                </button>
                                                            ) : (
                                                                <span className="text-gray-400 italic flex items-center gap-1">
                                                                    <XCircle className="w-3 h-3" /> ไม่พบรูปเซลฟี่คู่บัตร
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm text-gray-700">
                                                <div className="space-y-1">
                                                    <p className="font-semibold text-gray-900 flex items-center gap-1">
                                                        <CreditCard className="w-3 h-3 text-gray-400" />
                                                        {item.bankDetails?.bankName}
                                                    </p>
                                                    <p className="text-gray-600">{item.bankDetails?.accountNumber}</p>
                                                    <p className="text-gray-500">{item.bankDetails?.accountName}</p>
                                                </div>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="font-bold text-gray-900 text-lg">
                                                        {item.netAmount ? item.netAmount.toLocaleString() : Math.floor(item.amount * 0.6).toLocaleString()} THB
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        จาก {item.amount.toLocaleString()} เครดิต
                                                    </span>
                                                    {item.revenueShare && (
                                                        <span className="text-[10px] text-gray-400">
                                                            (ส่วนแบ่ง {item.revenueShare}%)
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4 text-center">
                                                {getStatusBadge(item.status)}
                                                {item.adminNote && (
                                                    <p className="text-xs text-red-500 mt-1">{item.adminNote}</p>
                                                )}
                                            </td>
                                            <td className="p-4 text-center">
                                                {item.status === 'pending' && (
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            onClick={() => handleApprove(item._id, item.amount, item.netAmount)}
                                                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-green-200 hover:border-green-300"
                                                            title="อนุมัติ (โอนแล้ว)"
                                                        >
                                                            <CheckCircle className="w-5 h-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleReject(item._id)}
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200 hover:border-red-300"
                                                            title="ปฏิเสธ"
                                                        >
                                                            <XCircle className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                })()}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};
