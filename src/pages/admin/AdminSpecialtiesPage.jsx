import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import axiosInstance from '../../services/axios';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import Swal from 'sweetalert2';

export const AdminSpecialtiesPage = () => {
    const [specialties, setSpecialties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '' });

    useEffect(() => {
        fetchSpecialties();
    }, []);

    const fetchSpecialties = async () => {
        try {
            setLoading(true);
            const res = await axiosInstance.get('/specialties');
            if (res.data.success) {
                setSpecialties(res.data.data);
            }
        } catch (error) {
            console.error('Error fetching specialties:', error);
            Swal.fire('Error', 'Failed to load specialties', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await axiosInstance.put(`/specialties/${editingItem._id}`, formData);
                Swal.fire('Success', 'อัปเดตข้อมูลสำเร็จ', 'success');
            } else {
                await axiosInstance.post('/specialties', formData);
                Swal.fire('Success', 'เพิ่มข้อมูลสำเร็จ', 'success');
            }
            setIsModalOpen(false);
            setEditingItem(null);
            setFormData({ name: '', description: '' });
            fetchSpecialties();
        } catch (error) {
            console.error('Error saving specialty:', error);
            Swal.fire('Error', error.response?.data?.message || 'บันทึกไม่สำเร็จ', 'error');
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: "การลบอาจส่งผลต่อหมอดูที่ใช้ความเชี่ยวชาญนี้",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'ลบ',
            cancelButtonText: 'ยกเลิก',
            confirmButtonColor: '#d33',
        });

        if (result.isConfirmed) {
            try {
                await axiosInstance.delete(`/specialties/${id}`);
                Swal.fire('Deleted!', 'ลบข้อมูลสำเร็จ', 'success');
                fetchSpecialties();
            } catch (error) {
                Swal.fire('Error', 'ลบไม่สำเร็จ', 'error');
            }
        }
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setFormData({ name: item.name, category: item.category || 'ทั่วไป', description: item.description || '' });
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">จัดการความเชี่ยวชาญ</h1>
                    <p className="text-gray-500">เพิ่ม ลบ หรือแก้ไขรายการความเชี่ยวชาญสำหรับหมอดู</p>
                </div>
                <Button onClick={() => {
                    setEditingItem(null);
                    setFormData({ name: '', category: '', description: '' });
                    setIsModalOpen(true);
                }}>
                    <Plus className="w-4 h-4 mr-2" /> เพิ่มรายการ
                </Button>
            </div>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ชื่อความเชี่ยวชาญ</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">หมวดหมู่</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">คำอธิบาย</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr><td colSpan="4" className="px-6 py-4 text-center">Loading...</td></tr>
                            ) : specialties.length === 0 ? (
                                <tr><td colSpan="4" className="px-6 py-4 text-center">ไม่พบข้อมูล</td></tr>
                            ) : (
                                specialties.map((item) => (
                                    <tr key={item._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <span className="px-2 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
                                                {item.category || 'ทั่วไป'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.description || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => openEditModal(item)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(item._id)} className="text-red-600 hover:text-red-900">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                    <div className="bg-white rounded-lg w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">
                                {editingItem ? 'แก้ไขความเชี่ยวชาญ' : 'เพิ่มความเชี่ยวชาญ'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อความเชี่ยวชาญ</label>
                                <Input
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    placeholder="เช่น โหราศาสตร์ไทย"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">หมวดหมู่</label>
                                <Input
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    placeholder="เช่น โหราศาสตร์, ไพ่ & เครื่องมือทำนาย"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">คำอธิบาย (ถ้ามี)</label>
                                <Input
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="คำอธิบายเพิ่มเติม"
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>ยกเลิก</Button>
                                <Button type="submit">{editingItem ? 'บันทึกการแก้ไข' : 'เพิ่มข้อมูล'}</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
