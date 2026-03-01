import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    User,
    Mail,
    Phone,
    Camera,
    Save,
    X,
    Edit2,
    Wallet,
    Calendar,
    Star,
    Shield,
    CreditCard
} from 'lucide-react';
import Swal from 'sweetalert2';
import axiosInstance from '../../services/axios';

export const ProfilePage = () => {
    const { user, updateProfile } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
    });
    const [isEditing, setIsEditing] = useState(false);

    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await updateProfile(formData);
            setIsEditing(false);
            Swal.fire({
                icon: 'success',
                title: 'บันทึกสำเร็จ!',
                text: 'ข้อมูลโปรไฟล์ของคุณได้รับการอัปเดตแล้ว',
                confirmButtonColor: '#9333ea',
                timer: 2000
            });
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setFormData({
            name: user?.name || '',
            email: user?.email || '',
            phone: user?.phone || '',
        });
    };

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            Swal.fire({
                icon: 'error',
                title: 'ไฟล์ขนาดใหญ่เกินไป',
                text: 'กรุณาอัปโหลดรูปภาพขนาดไม่เกิน 5MB',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        try {
            setIsUploading(true);
            const formData = new FormData();
            formData.append('image', file);
            formData.append('folder', 'dudung/users/avatars');

            const response = await axiosInstance.post('/upload/image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.success) {
                const imageUrl = response.data.data.url;

                // Update profile with new avatar URL
                await updateProfile({ avatar: imageUrl });

                Swal.fire({
                    icon: 'success',
                    title: 'อัปโหลดรูปภาพสำเร็จ',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000
                });
            }
        } catch (error) {
            console.error('Upload error:', error);
            Swal.fire({
                icon: 'error',
                title: 'อัปโหลดไม่สำเร็จ',
                text: error.response?.data?.message || 'เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 py-8">
            <div className="max-w-5xl mx-auto px-4">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">โปรไฟล์ของฉัน</h1>
                    <p className="text-sm text-gray-600 mt-1">จัดการข้อมูลส่วนตัวและการตั้งค่าบัญชี</p>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Left Column - Profile Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            {/* Avatar */}
                            <div className="flex flex-col items-center">
                                <div className="relative">
                                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg overflow-hidden">
                                        {user?.avatar ? (
                                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                        ) : (
                                            user?.name?.charAt(0) || 'U'
                                        )}
                                    </div>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleImageChange}
                                        className="hidden"
                                        accept="image/*"
                                    />
                                    <button
                                        onClick={handleImageClick}
                                        disabled={isUploading}
                                        className="absolute bottom-0 right-0 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white hover:bg-purple-700 transition-colors shadow-md disabled:opacity-70"
                                    >
                                        {isUploading ? (
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        ) : (
                                            <Camera className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                                <h2 className="text-lg font-bold text-gray-900 mt-4">{user?.name}</h2>
                                <p className="text-sm text-gray-500">{user?.email}</p>

                                {/* Role Badge */}
                                <div className="mt-3 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold flex items-center gap-1">
                                    <Shield className="w-3 h-3" />
                                    {user?.role === 'admin' ? 'ผู้ดูแลระบบ' : user?.role === 'advisor' ? 'นักพยากรณ์' : 'สมาชิก'}
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Wallet className="w-4 h-4" />
                                        <span className="text-sm">เครดิต</span>
                                    </div>
                                    <span className="text-sm font-bold text-purple-600">{user?.credits || 0} เครดิต</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Calendar className="w-4 h-4" />
                                        <span className="text-sm">สมาชิกตั้งแต่</span>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-900">
                                        {new Date(user?.createdAt || Date.now()).toLocaleDateString('th-TH', { year: 'numeric', month: 'short' })}
                                    </span>
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <button
                                    onClick={() => navigate('/wallet')}
                                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center justify-center gap-2"
                                >
                                    <CreditCard className="w-4 h-4" />
                                    เติมเครดิต
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Profile Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            {/* Form Header */}
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-gray-900">ข้อมูลส่วนตัว</h3>
                                {!isEditing && (
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="flex items-center gap-2 px-4 py-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors text-sm font-semibold"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                        แก้ไข
                                    </button>
                                )}
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        ชื่อ - นามสกุล
                                    </label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className={`w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm ${isEditing
                                                ? 'border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200'
                                                : 'border-gray-200 bg-gray-50 text-gray-600'
                                                } transition-all outline-none`}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        อีเมล
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className={`w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm ${isEditing
                                                ? 'border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200'
                                                : 'border-gray-200 bg-gray-50 text-gray-600'
                                                } transition-all outline-none`}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        เบอร์โทรศัพท์
                                    </label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className={`w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm ${isEditing
                                                ? 'border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200'
                                                : 'border-gray-200 bg-gray-50 text-gray-600'
                                                } transition-all outline-none`}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                {isEditing && (
                                    <div className="flex gap-3 pt-4">
                                        <button
                                            type="submit"
                                            disabled={isSaving}
                                            className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            {isSaving ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                    กำลังบันทึก...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-4 h-4" />
                                                    บันทึกการเปลี่ยนแปลง
                                                </>
                                            )}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleCancel}
                                            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-semibold text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <X className="w-4 h-4" />
                                            ยกเลิก
                                        </button>
                                    </div>
                                )}
                            </form>
                        </div>

                        {/* Additional Info */}
                        <div className="mt-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Shield className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 mb-1">ความปลอดภัยของข้อมูล</h4>
                                    <p className="text-xs text-gray-600">
                                        ข้อมูลส่วนตัวของคุณได้รับการเข้ารหัสและปกป้องอย่างปลอดภัย เราจะไม่เปิดเผยข้อมูลของคุณกับบุคคลที่สาม
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
