import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
    Crown,
    Edit2,
    Save,
    X,
    Plus,
    Trash2,
    AlertCircle,
    CheckCircle
} from 'lucide-react';
import axiosInstance from '../../services/axios';
import Swal from 'sweetalert2';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const AdminRankSettingsPage = () => {
    const [ranks, setRanks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [currentRank, setCurrentRank] = useState(null); // For edit modal
    const [showModal, setShowModal] = useState(false);

    // Initial form state
    const initialFormState = {
        name: '',
        level: 0,
        requiredSessions: 0,
        revenueShare: 50,
        color: 'gray'
    };
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        fetchRanks();
    }, []);

    const fetchRanks = async () => {
        try {
            setIsLoading(true);
            const response = await axiosInstance.get('/advisor-ranks');
            if (response.data.success) {
                setRanks(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching ranks:', error);
            Swal.fire('Error', 'ไม่สามารถโหลดข้อมูลระดับได้', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (rank) => {
        setIsEditing(true);
        setCurrentRank(rank);
        setFormData({
            name: rank.name,
            level: rank.level,
            requiredSessions: rank.requiredSessions,
            revenueShare: rank.revenueShare,
            color: rank.color || 'gray'
        });
        setShowModal(true);
    };

    const handleCreate = () => {
        setIsEditing(false);
        setCurrentRank(null);
        // Auto-suggest next level
        const maxLevel = ranks.length > 0 ? Math.max(...ranks.map(r => r.level)) : 0;
        setFormData({
            ...initialFormState,
            level: maxLevel + 1
        });
        setShowModal(true);
    };

    const handleDelete = async (id, name) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: `ต้องการลบระดับ "${name}" ใช่หรือไม่?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'ลบ',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await axiosInstance.delete(`/advisor-ranks/${id}`);
                Swal.fire('สำเร็จ', 'ลบข้อมูลเรียบร้อยแล้ว', 'success');
                fetchRanks();
            } catch (error) {
                console.error('Error deleting rank:', error);
                Swal.fire('Error', 'ไม่สามารถลบข้อมูลได้', 'error');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing && currentRank) {
                await axiosInstance.put(`/advisor-ranks/${currentRank._id}`, formData);
                Swal.fire('สำเร็จ', 'อัปเดตข้อมูลเรียบร้อยแล้ว', 'success');
            } else {
                await axiosInstance.post('/advisor-ranks', formData);
                Swal.fire('สำเร็จ', 'สร้างระดับใหม่เรียบร้อยแล้ว', 'success');
            }
            setShowModal(false);
            fetchRanks();
        } catch (error) {
            console.error('Error saving rank:', error);
            Swal.fire('Error', error.response?.data?.message || 'เกิดข้อผิดพลาดในการบันทึก', 'error');
        }
    };

    const COLORS = [
        { name: 'Gray', value: 'gray', class: 'bg-gray-100 text-gray-800' },
        { name: 'Blue', value: 'blue', class: 'bg-blue-100 text-blue-800' },
        { name: 'Green', value: 'green', class: 'bg-green-100 text-green-800' },
        { name: 'Purple', value: 'purple', class: 'bg-purple-100 text-purple-800' },
        { name: 'Red', value: 'red', class: 'bg-red-100 text-red-800' },
        { name: 'Amber', value: 'amber', class: 'bg-amber-100 text-amber-800' },
        { name: 'Pink', value: 'pink', class: 'bg-pink-100 text-pink-800' },
        { name: 'Cyan', value: 'cyan', class: 'bg-cyan-100 text-cyan-800' },
    ];

    return (
        <AdminLayout>
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">ตั้งค่าระดับหมอดู (Advisor Ranks)</h1>
                    <p className="text-gray-500 text-sm">กำหนดเงื่อนไขการเลื่อนขั้นและส่วนแบ่งรายได้</p>
                </div>
                <Button onClick={handleCreate} className="bg-purple-600 hover:bg-purple-700 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    เพิ่มระดับใหม่
                </Button>
            </div>

            <Card className="overflow-hidden shadow-lg border border-gray-200">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="p-4 font-semibold text-gray-600">Level</th>
                                <th className="p-4 font-semibold text-gray-600">ชื่อระดับ (Rank Name)</th>
                                <th className="p-4 font-semibold text-gray-600">เงื่อนไข (ครั้ง)</th>
                                <th className="p-4 font-semibold text-gray-600">ส่วนแบ่งรายได้ (%)</th>
                                <th className="p-4 font-semibold text-gray-600">สีป้าย (Badge)</th>
                                <th className="p-4 font-semibold text-gray-600 text-right">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">
                                        กำลังโหลดข้อมูล...
                                    </td>
                                </tr>
                            ) : ranks.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">
                                        ไม่พบข้อมูล
                                    </td>
                                </tr>
                            ) : (
                                ranks.map((rank) => (
                                    <tr key={rank._id} className="border-b border-gray-100 hover:bg-gray-50/50">
                                        <td className="p-4">
                                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600">
                                                {rank.level}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <Crown className={`w-4 h-4 text-${rank.color || 'gray'}-500`} />
                                                <span className="font-medium text-gray-900">{rank.name}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <CheckCircle className="w-4 h-4 text-green-500" />
                                                <span>ให้บริการครบ {rank.requiredSessions.toLocaleString()} ครั้ง</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                {rank.revenueShare}%
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs capitalize bg-${rank.color}-100 text-${rank.color}-800`}>
                                                {rank.color}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleEdit(rank)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(rank._id, rank.name)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Edit/Create Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-800">
                                {isEditing ? 'แก้ไขระดับ' : 'เพิ่มระดับใหม่'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Level (ลำดับ)</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={formData.level}
                                        onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) || 0 })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อระดับ (Rank Name)</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                                        placeholder="เช่น หมอใหม่ไฟแรง"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">เงื่อนไขการเลื่อนขั้น (จำนวนครั้งที่ให้บริการ)</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={formData.requiredSessions}
                                        onChange={(e) => setFormData({ ...formData, requiredSessions: parseInt(e.target.value) || 0 })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">ครั้ง</span>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">* ระบบจะใช้ค่านี้ตรวจสอบสำหรับการเลื่อนขั้นอัตโนมัติ (ในอนาคต)</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">ส่วนแบ่งรายได้ (Revenue Share)</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        max="100"
                                        value={formData.revenueShare}
                                        onChange={(e) => setFormData({ ...formData, revenueShare: parseFloat(e.target.value) || 0 })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">สีป้าย (Badge Color)</label>
                                <div className="flex flex-wrap gap-2">
                                    {COLORS.map((color) => (
                                        <button
                                            key={color.value}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, color: color.value })}
                                            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${formData.color === color.value
                                                    ? 'border-gray-800 scale-110'
                                                    : 'border-transparent hover:scale-105'
                                                }`}
                                            title={color.name}
                                        >
                                            <div className={`w-6 h-6 rounded-full bg-${color.value}-500`}></div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setShowModal(false)}
                                >
                                    ยกเลิก
                                </Button>
                                <Button
                                    type="submit"
                                    className="bg-purple-600 hover:bg-purple-700 text-white"
                                >
                                    <Save className="w-4 h-4 mr-2" />
                                    บันทึก
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};
