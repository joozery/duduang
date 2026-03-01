import React, { useState, useEffect } from 'react';
import axiosApi from '../../services/axios';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
    Plus,
    Search,
    Filter,
    Edit3,
    Trash2,
    X,
    Image as ImageIcon,
    Check,
    ArrowUp,
    ArrowDown
} from 'lucide-react';
import Swal from 'sweetalert2';

export const AdminBannersPage = () => {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentBanner, setCurrentBanner] = useState(null);

    const [form, setForm] = useState({
        title: '',
        subtitle: '',
        link: '',
        order: 0,
        isActive: true,
        image: null
    });

    const [imagePreview, setImagePreview] = useState(null);

    useEffect(() => {
        fetchBanners();
    }, []);

    const fetchBanners = async () => {
        try {
            setLoading(true);
            const { data } = await axiosApi.get('/banners/admin');
            setBanners(data.data);
        } catch (error) {
            console.error('Error fetching banners:', error);
            Swal.fire('Error', 'ไม่สามารถดึงข้อมูลแบนเนอร์ได้', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setForm(prev => ({ ...prev, image: file }));
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('title', form.title);
        formData.append('subtitle', form.subtitle || '');
        formData.append('link', form.link || '');
        formData.append('order', form.order);
        formData.append('isActive', form.isActive);

        if (form.image) {
            formData.append('image', form.image);
        }

        try {
            if (isEditing) {
                await axiosApi.put(`/banners/${currentBanner._id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                Swal.fire('Success', 'อัปเดตแบนเนอร์เรียบร้อยแล้ว', 'success');
            } else {
                if (!form.image) {
                    // Swal.fire('Error', 'กรุณาอัปโหลดรูปภาพ', 'error');
                    // return;
                }
                await axiosApi.post('/banners', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                Swal.fire('Success', 'สร้างแบนเนอร์ใหม่เรียบร้อยแล้ว', 'success');
            }
            setIsModalOpen(false);
            fetchBanners();
        } catch (error) {
            console.error('Error saving banner:', error);
            Swal.fire('Error', 'เกิดข้อผิดพลาดในการบันทึกแบนเนอร์', 'error');
        }
    };

    const openCreateModal = () => {
        setIsEditing(false);
        setForm({
            title: '',
            subtitle: '',
            link: '',
            order: banners.length + 1,
            isActive: true,
            image: null
        });
        setImagePreview(null);
        setIsModalOpen(true);
    };

    const openEditModal = (banner) => {
        setIsEditing(true);
        setCurrentBanner(banner);
        setForm({
            title: banner.title,
            subtitle: banner.subtitle || '',
            link: banner.link || '',
            order: banner.order,
            isActive: banner.isActive,
            image: null // We don't send existing image URL back, only new file if changed
        });
        setImagePreview(banner.imageUrl);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: "คุณจะไม่สามารถกู้คืนแบนเนอร์นี้ได้!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'ใช่, ลบเลย!',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await axiosApi.delete(`/banners/${id}`);
                Swal.fire('Deleted!', 'ลบแบนเนอร์เรียบร้อยแล้ว', 'success');
                fetchBanners();
            } catch (error) {
                console.error('Error deleting banner:', error);
                Swal.fire('Error', 'เกิดข้อผิดพลาดในการลบแบนเนอร์', 'error');
            }
        }
    };

    // Filter Logic
    const filteredBanners = banners.filter(banner => {
        return banner.title.toLowerCase().includes(searchTerm.toLowerCase());
    });

    return (
        <AdminLayout>
            <div className="p-6 bg-gray-50 min-h-screen">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">จัดการแบนเนอร์</h1>
                        <p className="text-gray-500">จัดการสไลด์หน้าแรก (Hero Section)</p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2 hover:bg-purple-700 transition-colors shadow-sm"
                    >
                        <Plus className="w-5 h-5" />
                        เพิ่มแบนเนอร์
                    </button>
                </div>

                {/* Filters */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex items-center gap-2 max-w-md">
                    <Search className="w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="ค้นหาแบนเนอร์..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent border-none focus:outline-none text-sm w-full"
                    />
                </div>

                {/* Banners Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-center w-20">ลำดับ</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase w-32">รูปภาพ</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase">หัวข้อ / รายละเอียด</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-center">ลิงก์</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-center">สถานะ</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="p-8 text-center text-gray-500">กำลังโหลดข้อมูล...</td>
                                    </tr>
                                ) : filteredBanners.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="p-8 text-center text-gray-500">ไม่พบข้อมูลแบนเนอร์</td>
                                    </tr>
                                ) : (
                                    filteredBanners.map((banner) => (
                                        <tr key={banner._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4 text-center font-bold text-gray-700">
                                                {banner.order}
                                            </td>
                                            <td className="p-4">
                                                <div className="w-24 aspect-[2/1] rounded-lg bg-gray-200 overflow-hidden border border-gray-200">
                                                    <img src={banner.imageUrl} alt="" className="w-full h-full object-cover" />
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <p className="font-semibold text-gray-900">{banner.title}</p>
                                                {banner.subtitle && <p className="text-xs text-gray-500 line-clamp-1">{banner.subtitle}</p>}
                                            </td>
                                            <td className="p-4 text-center">
                                                {banner.link ? (
                                                    <a href={banner.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs truncate max-w-[150px] inline-block">
                                                        {banner.link}
                                                    </a>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">-</span>
                                                )}
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${banner.isActive
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {banner.isActive ? 'ใช้งาน' : 'ปิดใช้งาน'}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(banner)}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="แก้ไข"
                                                    >
                                                        <Edit3 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(banner._id)}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="ลบ"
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
                </div>

                {/* Modal Form */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
                        <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl relative">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            <div className="p-6 md:p-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                    {isEditing ? 'แก้ไขแบนเนอร์' : 'เพิ่มแบนเนอร์ใหม่'}
                                </h2>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Image Upload */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            รูปภาพแบนเนอร์
                                        </label>
                                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-purple-500 transition-colors bg-gray-50 text-center relative">
                                            {imagePreview ? (
                                                <div className="relative inline-block w-full aspect-[2/1]">
                                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-lg shadow-md" />
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setImagePreview(null);
                                                            setForm(prev => ({ ...prev, image: null }));
                                                        }}
                                                        className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full shadow-lg hover:bg-red-600"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <label className="cursor-pointer block py-8">
                                                    <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                                    <p className="text-gray-600 mb-2">คลิกเพื่ออัปโหลดรูปภาพ</p>
                                                    <p className="text-xs text-gray-500">แนะนำขนาด 1920x960px หรืออัตราส่วน 2:1 (PNG, JPG)</p>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleImageChange}
                                                        className="hidden"
                                                    />
                                                </label>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">หัวข้อ (Title)</label>
                                            <input
                                                type="text"
                                                name="title"
                                                value={form.title}
                                                onChange={handleInputChange}
                                                // required
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                placeholder="ข้อความหลักบนแบนเนอร์"
                                            />
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">รายละเอียด (Subtitle)</label>
                                            <input
                                                type="text"
                                                name="subtitle"
                                                value={form.subtitle}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                placeholder="ข้อความรอง (ไม่บังคับ)"
                                            />
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">ลิงก์ (Link)</label>
                                            <input
                                                type="text"
                                                name="link"
                                                value={form.link}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                placeholder="เช่น /advisors หรือ https://..."
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">ลำดับการแสดงผล</label>
                                            <input
                                                type="number"
                                                name="order"
                                                value={form.order}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                            />
                                        </div>

                                        <div className="flex items-end pb-2">
                                            <label className="flex items-center gap-3 cursor-pointer p-3 border border-gray-200 rounded-lg w-full bg-gray-50 hover:bg-gray-100 transition-colors">
                                                <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${form.isActive ? 'bg-purple-600' : 'bg-gray-200'
                                                    }`}>
                                                    <span
                                                        className={`${form.isActive ? 'translate-x-6' : 'translate-x-1'
                                                            } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                                                    />
                                                    <input
                                                        type="checkbox"
                                                        name="isActive"
                                                        checked={form.isActive}
                                                        onChange={handleInputChange}
                                                        className="sr-only"
                                                    />
                                                </div>
                                                <span className="text-sm font-medium text-gray-900">
                                                    {form.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                                                </span>
                                            </label>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                        <button
                                            type="button"
                                            onClick={() => setIsModalOpen(false)}
                                            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                                        >
                                            ยกเลิก
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 font-medium shadow-md hover:shadow-lg transition-all"
                                        >
                                            {isEditing ? 'แบนทึกการแก้ไข' : 'สร้างแบนเนอร์'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};
