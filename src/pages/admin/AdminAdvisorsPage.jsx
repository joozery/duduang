import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { CheckCircle, XCircle, Eye, Clock, Loader2, FileText, X, Image as ImageIcon, Download, Edit, Trash2, MoreVertical, Search, Percent } from 'lucide-react';
import axiosInstance from '../../services/axios';
import Swal from 'sweetalert2';


export const AdminAdvisorsPage = () => {
    const [advisors, setAdvisors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [processingId, setProcessingId] = useState(null);
    const [selectedAdvisor, setSelectedAdvisor] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingAdvisor, setEditingAdvisor] = useState(null);
    const [formData, setFormData] = useState({
        displayName: '',
        description: '',
        pricePerSession: '',
        experience: '',
        specialties: [],
        rank: 'หมอใหม่ไฟแรง',
        revenueShare: 50
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [rankOptions, setRankOptions] = useState([]);

    // Fetch advisors and ranks
    useEffect(() => {
        fetchAdvisors();
        fetchRanks();
    }, []);

    const fetchRanks = async () => {
        try {
            const response = await axiosInstance.get('/advisor-ranks');
            if (response.data.success) {
                // Map to format expected by UI if needed, or just use raw data
                // Backend returns: { name, level, requiredSessions, revenueShare, ... }
                // UI expects: { label: name, defaultShare: revenueShare }
                const mappedRanks = response.data.data.map(r => ({
                    label: r.name,
                    defaultShare: r.revenueShare,
                    level: r.level
                }));
                // Sort by level
                mappedRanks.sort((a, b) => a.level - b.level);
                setRankOptions(mappedRanks);
            }
        } catch (error) {
            console.error('Error fetching ranks:', error);
        }
    };

    const fetchAdvisors = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await axiosInstance.get('/advisors');

            if (response.data.success) {
                const mappedAdvisors = response.data.data.map(advisor => ({
                    _id: advisor._id,
                    id: advisor._id,
                    name: advisor.displayName || advisor.user?.name || 'ไม่มีชื่อ',
                    email: advisor.user?.email || '',
                    phone: advisor.user?.phone || '',
                    credits: advisor.user?.credits || 0,
                    status: advisor.isVerified ? 'approved' : 'pending',
                    rating: advisor.rating || 0,
                    totalReviews: advisor.totalReviews || 0,
                    appliedAt: advisor.createdAt || new Date().toISOString(),
                    avatar: advisor.user?.avatar || null,
                    specialties: advisor.specialties || [],
                    experience: advisor.experience || 0,
                    pricePerSession: advisor.pricePerSession || 0,
                    description: advisor.description || '',
                    idCardUrl: advisor.idCardUrl || null,
                    selfieWithIdCardUrl: advisor.selfieWithIdCardUrl || null,
                    certificateUrl: advisor.certificateUrl || null,
                    fullData: advisor // Keep full data for detail view
                }));
                setAdvisors(mappedAdvisors);
            } else {
                setError('ไม่สามารถโหลดข้อมูลหมอดูได้');
            }
        } catch (err) {
            console.error('Error fetching advisors:', err);
            setError(err.response?.data?.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (advisorId) => {
        try {
            setProcessingId(advisorId);
            const response = await axiosInstance.put(`/advisors/${advisorId}/approve`);
            if (response.data.success) {
                await fetchAdvisors();
                alert('อนุมัติหมอดูสำเร็จ');
            }
        } catch (err) {
            console.error('Error approving advisor:', err);
            alert(err.response?.data?.message || 'เกิดข้อผิดพลาดในการอนุมัติ');
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (advisorId) => {
        if (!confirm('คุณต้องการปฏิเสธหมอดูคนนี้หรือไม่?')) {
            return;
        }
        try {
            setProcessingId(advisorId);
            const response = await axiosInstance.put(`/advisors/${advisorId}/reject`);
            if (response.data.success) {
                await fetchAdvisors();
                alert('ปฏิเสธหมอดูสำเร็จ');
            }
        } catch (err) {
            console.error('Error rejecting advisor:', err);
            alert(err.response?.data?.message || 'เกิดข้อผิดพลาดในการปฏิเสธ');
        } finally {
            setProcessingId(null);
        }
    };

    const handleViewDetails = async (advisor) => {
        try {
            // Fetch full advisor details
            const response = await axiosInstance.get(`/advisors/${advisor._id}`);
            if (response.data.success) {
                setSelectedAdvisor({
                    ...advisor,
                    ...response.data.data
                });
                setShowDetailModal(true);
            }
        } catch (err) {
            console.error('Error fetching advisor details:', err);
            // Use existing data if API fails
            setSelectedAdvisor(advisor);
            setShowDetailModal(true);
        }
    };

    const handleEdit = (advisor) => {
        setEditingAdvisor(advisor);
        setFormData({
            displayName: advisor.name || '',
            description: advisor.description || '',
            pricePerSession: advisor.pricePerSession || '',
            experience: advisor.experience || '',
            specialties: advisor.specialties || [],
            rank: advisor.fullData?.rank || 'หมอใหม่ไฟแรง',
            revenueShare: advisor.fullData?.revenueShare || 50
        });
        setShowEditModal(true);
    };

    const handleRankChange = (e) => {
        const newRank = e.target.value;
        const rankOption = rankOptions.find(r => r.label === newRank);
        setFormData({
            ...formData,
            rank: newRank,
            revenueShare: rankOption ? rankOption.defaultShare : formData.revenueShare
        });
    };

    const handleUpdateAdvisor = async (e) => {
        e.preventDefault();
        try {
            setProcessingId(editingAdvisor._id);
            const response = await axiosInstance.put(`/advisors/${editingAdvisor._id}`, formData);
            if (response.data.success) {
                await fetchAdvisors();
                setShowEditModal(false);
                setEditingAdvisor(null);
                Swal.fire({
                    icon: 'success',
                    title: 'อัปเดตสำเร็จ',
                    text: 'อัปเดตข้อมูลหมอดูสำเร็จ',
                    timer: 2000,
                    showConfirmButton: false
                });
            }
        } catch (err) {
            console.error('Error updating advisor:', err);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: err.response?.data?.message || 'ไม่สามารถอัปเดตข้อมูลได้'
            });
        } finally {
            setProcessingId(null);
        }
    };

    const handleDelete = (advisor) => {
        setEditingAdvisor(advisor);
        setShowDeleteModal(true);
    };

    const handleConfirmDelete = async () => {
        try {
            setProcessingId(editingAdvisor._id);
            const response = await axiosInstance.delete(`/advisors/${editingAdvisor._id}`);
            if (response.data.success) {
                await fetchAdvisors();
                setShowDeleteModal(false);
                setEditingAdvisor(null);
                Swal.fire({
                    icon: 'success',
                    title: 'ลบสำเร็จ',
                    text: 'ลบหมอดูสำเร็จ',
                    timer: 2000,
                    showConfirmButton: false
                });
            }
        } catch (err) {
            console.error('Error deleting advisor:', err);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: err.response?.data?.message || 'ไม่สามารถลบหมอดูได้'
            });
        } finally {
            setProcessingId(null);
        }
    };

    const totalAdvisors = advisors.length;
    const pendingAdvisors = advisors.filter(a => a.status === 'pending').length;
    const approvedAdvisors = advisors.filter(a => a.status === 'approved').length;

    return (
        <AdminLayout>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">จัดการหมอดู</h1>
                    <p className="text-gray-600">อนุมัติและจัดการบัญชีหมอดู</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-100">
                    <p className="text-sm text-gray-600 mb-2">หมอดูทั้งหมด</p>
                    <p className="text-4xl font-extrabold text-blue-600">{totalAdvisors}</p>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-4 border border-orange-100">
                    <p className="text-sm text-gray-600 mb-2">รออนุมัติ</p>
                    <p className="text-4xl font-extrabold text-orange-600">{pendingAdvisors}</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
                    <p className="text-sm text-gray-600 mb-2">อนุมัติแล้ว</p>
                    <p className="text-4xl font-extrabold text-green-600">{approvedAdvisors}</p>
                </div>
            </div>

            {/* Search Box */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
                <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                    <Search className="w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="ค้นหาชื่อหมอดู, อีเมล, เบอร์โทร..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent border-none outline-none text-sm flex-1 text-gray-700"
                    />
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 flex flex-col items-center justify-center">
                    <Loader2 className="w-8 h-8 text-purple-600 animate-spin mb-4" />
                    <p className="text-gray-600">กำลังโหลดข้อมูลหมอดู...</p>
                </div>
            )}

            {/* Error State */}
            {error && !loading && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
                    <p className="text-red-700 font-medium">เกิดข้อผิดพลาด: {error}</p>
                    <button
                        onClick={fetchAdvisors}
                        className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                        ลองใหม่
                    </button>
                </div>
            )}

            {/* Advisors Table */}
            {!loading && !error && (

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">หมอดู</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">สถานะ</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ระดับ</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">เครดิต / รายได้รวม</th>
                                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">การจัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {advisors.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                                            ไม่พบข้อมูลหมอดู
                                        </td>
                                    </tr>
                                ) : (
                                    advisors.filter(advisor => {
                                        if (!searchTerm) return true;
                                        const search = searchTerm.toLowerCase();
                                        return (
                                            advisor.name?.toLowerCase().includes(search) ||
                                            advisor.email?.toLowerCase().includes(search) ||
                                            advisor.phone?.includes(searchTerm)
                                        );
                                    }).map(advisor => (
                                        <tr key={advisor._id || advisor.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    {advisor.avatar ? (
                                                        <img src={advisor.avatar} alt={advisor.name} className="w-10 h-10 rounded-lg object-cover" />
                                                    ) : (
                                                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-semibold">
                                                            {advisor.name.charAt(0)}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{advisor.name}</p>
                                                        <p className="text-sm text-gray-500">{advisor.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Badge variant={advisor.status === 'approved' ? 'success' : 'warning'}>
                                                    {advisor.status === 'approved' ? 'อนุมัติแล้ว' : 'รออนุมัติ'}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <Badge variant="purple" className="mb-1 w-fit">
                                                        {advisor.fullData?.rank || 'หมอใหม่ไฟแรง'}
                                                    </Badge>
                                                    <span className="text-xs text-gray-500">
                                                        ส่วนแบ่ง: {advisor.fullData?.revenueShare || 50}%
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-green-600" title="เครดิตคงเหลือ (ถอนได้)">{(advisor.credits || 0).toLocaleString()} (คงเหลือ)</span>
                                                    <span className="text-xs text-gray-500" title="รายได้รวมทั้งหมด">รวม: {(advisor.fullData?.earnings || 0).toLocaleString()}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleViewDetails(advisor)}
                                                        className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-1"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        ดูข้อมูล
                                                    </button>
                                                    <button
                                                        onClick={() => handleEdit(advisor)}
                                                        className="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                        แก้ไข
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(advisor)}
                                                        disabled={processingId === advisor._id}
                                                        className="px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                        ลบ
                                                    </button>
                                                    {advisor.status === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleApprove(advisor._id)}
                                                                disabled={processingId === advisor._id}
                                                                className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                {processingId === advisor._id ? (
                                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                                ) : (
                                                                    <CheckCircle className="w-4 h-4" />
                                                                )}
                                                                อนุมัติ
                                                            </button>
                                                            <button
                                                                onClick={() => handleReject(advisor._id)}
                                                                disabled={processingId === advisor._id}
                                                                className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                {processingId === advisor._id ? (
                                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                                ) : (
                                                                    <XCircle className="w-4 h-4" />
                                                                )}
                                                                ปฏิเสธ
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            {showDetailModal && selectedAdvisor && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        {/* Header */}
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-gray-900">รายละเอียดหมอดู</h2>
                            <button
                                onClick={() => {
                                    setShowDetailModal(false);
                                    setSelectedAdvisor(null);
                                }}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-6">
                            {/* Basic Info */}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">ชื่อที่แสดง</label>
                                    <p className="text-gray-900">{selectedAdvisor.name}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">ระดับ / ส่วนแบ่ง</label>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="purple">{selectedAdvisor.fullData?.rank || 'หมอใหม่ไฟแรง'}</Badge>
                                        <span className="text-gray-600">{selectedAdvisor.fullData?.revenueShare || 50}%</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">อีเมล</label>
                                    <p className="text-gray-900">{selectedAdvisor.email}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">เบอร์โทรศัพท์</label>
                                    <p className="text-gray-900">{selectedAdvisor.phone || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">ประสบการณ์</label>
                                    <p className="text-gray-900">{selectedAdvisor.experience || 0} ปี</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">ราคาต่อครั้ง</label>
                                    <p className="text-gray-900">{selectedAdvisor.pricePerSession?.toLocaleString() || 0} บาท</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1">ความเชี่ยวชาญ</label>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {selectedAdvisor.specialties?.map((spec, idx) => (
                                            <span key={idx} className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-sm">
                                                {spec}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">คำอธิบาย</label>
                                <p className="text-gray-900 bg-gray-50 p-4 rounded-lg">{selectedAdvisor.description || '-'}</p>
                            </div>

                            {/* Documents Section */}
                            <div className="border-t border-gray-200 pt-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <FileText className="w-5 h-5" />
                                    เอกสารยืนยันตัวตน
                                </h3>

                                <div className="grid md:grid-cols-2 gap-4">
                                    {/* Profile Image */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">รูปโปรไฟล์</label>
                                        {selectedAdvisor.avatar ? (
                                            <div className="border border-gray-200 rounded-lg p-4">
                                                <img
                                                    src={selectedAdvisor.avatar}
                                                    alt="Profile"
                                                    className="w-full h-48 object-cover rounded-lg mb-2"
                                                />
                                                <a
                                                    href={selectedAdvisor.avatar}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    เปิดดูขนาดเต็ม
                                                </a>
                                            </div>
                                        ) : (
                                            <div className="border border-gray-200 rounded-lg p-8 text-center text-gray-400">
                                                <ImageIcon className="w-12 h-12 mx-auto mb-2" />
                                                <p>ไม่มีรูปโปรไฟล์</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* ID Card */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">บัตรประชาชน</label>
                                        {selectedAdvisor.idCardUrl ? (
                                            <div className="border border-gray-200 rounded-lg p-4">
                                                <img
                                                    src={selectedAdvisor.idCardUrl}
                                                    alt="ID Card"
                                                    className="w-full h-48 object-contain rounded-lg mb-2 bg-gray-50"
                                                />
                                                <a
                                                    href={selectedAdvisor.idCardUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    เปิดดูขนาดเต็ม
                                                </a>
                                            </div>
                                        ) : (
                                            <div className="border border-gray-200 rounded-lg p-8 text-center text-gray-400">
                                                <FileText className="w-12 h-12 mx-auto mb-2" />
                                                <p>ไม่มีบัตรประชาชน</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Selfie with ID Card */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">รูปถ่ายคู่กับบัตรประชาชน (Selfie)</label>
                                        {selectedAdvisor.selfieWithIdCardUrl ? (
                                            <div className="border border-gray-200 rounded-lg p-4">
                                                <img
                                                    src={selectedAdvisor.selfieWithIdCardUrl}
                                                    alt="Selfie with ID Card"
                                                    className="w-full h-48 object-contain rounded-lg mb-2 bg-gray-50"
                                                />
                                                <a
                                                    href={selectedAdvisor.selfieWithIdCardUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    เปิดดูขนาดเต็ม
                                                </a>
                                            </div>
                                        ) : (
                                            <div className="border border-gray-200 rounded-lg p-8 text-center text-gray-400">
                                                <FileText className="w-12 h-12 mx-auto mb-2" />
                                                <p>ไม่มีรูปถ่ายคู่บัตร (Selfie)</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Certificate */}
                                    {selectedAdvisor.certificateUrl && (
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">ใบรับรอง / ประกาศนียบัตร</label>
                                            <div className="border border-gray-200 rounded-lg p-4">
                                                <img
                                                    src={selectedAdvisor.certificateUrl}
                                                    alt="Certificate"
                                                    className="w-full h-48 object-contain rounded-lg mb-2 bg-gray-50"
                                                />
                                                <a
                                                    href={selectedAdvisor.certificateUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    เปิดดูขนาดเต็ม
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            {selectedAdvisor.status === 'pending' && (
                                <div className="flex gap-3 pt-4 border-t border-gray-200">
                                    <button
                                        onClick={() => {
                                            setShowDetailModal(false);
                                            handleApprove(selectedAdvisor._id);
                                        }}
                                        disabled={processingId === selectedAdvisor._id}
                                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {processingId === selectedAdvisor._id ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <CheckCircle className="w-5 h-5" />
                                        )}
                                        อนุมัติ
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowDetailModal(false);
                                            handleReject(selectedAdvisor._id);
                                        }}
                                        disabled={processingId === selectedAdvisor._id}
                                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {processingId === selectedAdvisor._id ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <XCircle className="w-5 h-5" />
                                        )}
                                        ปฏิเสธ
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && editingAdvisor && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-gray-900">แก้ไขข้อมูลหมอดู</h2>
                            <button
                                onClick={() => {
                                    setShowEditModal(false);
                                    setEditingAdvisor(null);
                                }}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateAdvisor} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">ชื่อที่แสดง</label>
                                <input
                                    type="text"
                                    value={formData.displayName}
                                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    required
                                />
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">ระดับ (Rank)</label>
                                    <select
                                        value={formData.rank}
                                        onChange={handleRankChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    >
                                        {rankOptions.map(option => (
                                            <option key={option.label} value={option.label}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">ส่วนแบ่งหมอดู (%)</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={formData.revenueShare}
                                            onChange={(e) => setFormData({ ...formData, revenueShare: Number(e.target.value) })}
                                            className="w-full pl-4 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                            min="0"
                                            max="100"
                                            required
                                        />
                                        <Percent className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">อัตโนมัติตามระดับ: {rankOptions.find(r => r.label === formData.rank)?.defaultShare}%</p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">คำอธิบาย</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={4}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                />
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">ราคาต่อครั้ง (บาท)</label>
                                    <input
                                        type="number"
                                        value={formData.pricePerSession}
                                        onChange={(e) => setFormData({ ...formData, pricePerSession: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        min="0"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">ประสบการณ์ (ปี)</label>
                                    <input
                                        type="number"
                                        value={formData.experience}
                                        onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">ความเชี่ยวชาญ (คั่นด้วยจุลภาค)</label>
                                <input
                                    type="text"
                                    value={formData.specialties.join(', ')}
                                    onChange={(e) => setFormData({ ...formData, specialties: e.target.value.split(',').map(s => s.trim()).filter(s => s) })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    placeholder="โหราศาสตร์, ไพ่ยิปซี, เลขศาสตร์"
                                />
                                <p className="text-xs text-gray-500 mt-1">ตัวอย่าง: โหราศาสตร์, ไพ่ยิปซี, เลขศาสตร์</p>
                            </div>

                            <div className="flex gap-3 pt-4 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setEditingAdvisor(null);
                                    }}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    type="submit"
                                    disabled={processingId === editingAdvisor._id}
                                    className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {processingId === editingAdvisor._id ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        'บันทึก'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && editingAdvisor && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-2xl font-bold text-gray-900">ยืนยันการลบ</h2>
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setEditingAdvisor(null);
                                }}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <div className="mb-6">
                            <p className="text-gray-600 mb-2">
                                คุณต้องการลบหมอดู <span className="font-semibold text-gray-900">{editingAdvisor.name}</span> หรือไม่?
                            </p>
                            <p className="text-sm text-gray-500 mb-2">อีเมล: {editingAdvisor.email}</p>
                            <p className="text-sm text-red-600 mt-2">⚠️ การกระทำนี้ไม่สามารถยกเลิกได้</p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setEditingAdvisor(null);
                                }}
                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                disabled={processingId === editingAdvisor._id}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {processingId === editingAdvisor._id ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    'ลบ'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};
