import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Search, Filter, Plus, MoreVertical, Mail, Calendar, CheckCircle, XCircle, Chrome, MessageCircle, FileText, Loader2, Edit, Trash2, X } from 'lucide-react';
import axiosInstance from '../../services/axios';
import { useAuth } from '../../contexts/AuthContext';

export const AdminUsersPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [deleteUser, setDeleteUser] = useState(null);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'user'
    });
    const { user: currentUser } = useAuth();

    // Fetch users from API (only role 'user')
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);
                setError(null);
                // Only fetch users with role 'user'
                const response = await axiosInstance.get('/users?role=user');

                if (response.data.success) {
                    // Map API data to component format
                    const mappedUsers = response.data.users
                        .filter(user => user.role === 'user') // Double check filter
                        .map((user, index) => ({
                            id: user._id || index + 1,
                            _id: user._id,
                            name: user.name || 'ไม่มีชื่อ',
                            email: user.email || '',
                            role: user.role || 'user',
                            status: user.isActive !== false ? 'active' : 'inactive',
                            credits: user.credits || 0,
                            registrationMethod: user.registrationMethod || 'form',
                            avatar: user.avatar || null,
                            createdAt: user.createdAt || new Date().toISOString(),
                            lastLogin: user.lastLogin || null,
                            phone: user.phone || null
                        }));
                    setUsers(mappedUsers);
                } else {
                    setError('ไม่สามารถโหลดข้อมูลผู้ใช้ได้');
                }
            } catch (err) {
                console.error('Error fetching users:', err);
                setError(err.response?.data?.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (openMenuId && !event.target.closest('.relative')) {
                setOpenMenuId(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [openMenuId]);

    // Refresh users after update/delete (only role 'user')
    const refreshUsers = async () => {
        try {
            const response = await axiosInstance.get('/users?role=user');
            if (response.data.success) {
                const mappedUsers = response.data.users
                    .filter(user => user.role === 'user') // Double check filter
                    .map((user, index) => ({
                        id: user._id || index + 1,
                        _id: user._id,
                        name: user.name || 'ไม่มีชื่อ',
                        email: user.email || '',
                        role: user.role || 'user',
                        status: user.isActive !== false ? 'active' : 'inactive',
                        credits: user.credits || 0,
                        registrationMethod: user.registrationMethod || 'form',
                        avatar: user.avatar || null,
                        createdAt: user.createdAt || new Date().toISOString(),
                        lastLogin: user.lastLogin || null,
                        phone: user.phone || null
                    }));
                setUsers(mappedUsers);
            }
        } catch (err) {
            console.error('Error refreshing users:', err);
        }
    };

    // Handle edit user
    const handleEdit = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            email: user.email,
            role: user.role
        });
        setShowEditModal(true);
        setOpenMenuId(null);
    };

    // Handle update user
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const response = await axiosInstance.put(`/users/${editingUser._id}`, formData);
            if (response.data.success) {
                await refreshUsers();
                setShowEditModal(false);
                setEditingUser(null);
                alert('อัปเดตข้อมูลผู้ใช้สำเร็จ');
            }
        } catch (err) {
            console.error('Error updating user:', err);
            alert(err.response?.data?.message || 'เกิดข้อผิดพลาดในการอัปเดตข้อมูล');
        }
    };

    // Handle delete user
    const handleDeleteClick = (user) => {
        setDeleteUser(user);
        setShowDeleteModal(true);
        setOpenMenuId(null);
    };

    const handleDelete = async () => {
        try {
            const response = await axiosInstance.delete(`/users/${deleteUser._id}`);
            if (response.data.success) {
                await refreshUsers();
                setShowDeleteModal(false);
                setDeleteUser(null);
                alert('ลบผู้ใช้สำเร็จ');
            }
        } catch (err) {
            console.error('Error deleting user:', err);
            alert(err.response?.data?.message || 'เกิดข้อผิดพลาดในการลบผู้ใช้');
        }
    };

    // Mock data with different registration methods (fallback)
    const mockUsers = [
        {
            id: 1,
            name: 'สมชาย ใจดี',
            email: 'somchai@gmail.com',
            role: 'user',
            status: 'active',
            credits: 100,
            registrationMethod: 'google',
            avatar: null,
            createdAt: '2024-01-15T10:30:00',
            lastLogin: '2024-12-20T14:20:00'
        },
        {
            id: 2,
            name: 'สมหญิง รักดี',
            email: 'somying@gmail.com',
            role: 'user',
            status: 'active',
            credits: 50,
            registrationMethod: 'google',
            avatar: null,
            createdAt: '2024-02-10T09:15:00',
            lastLogin: '2024-12-19T16:45:00'
        },
        {
            id: 3,
            name: 'ประยุทธ์ มั่นคง',
            email: 'prayut@example.com',
            role: 'user',
            status: 'active',
            credits: 200,
            registrationMethod: 'form',
            avatar: null,
            createdAt: '2024-03-05T11:20:00',
            lastLogin: '2024-12-21T08:10:00'
        },
        {
            id: 4,
            name: 'วิภา สุขใจ',
            email: 'wipa@line.me',
            role: 'user',
            status: 'inactive',
            credits: 0,
            registrationMethod: 'line',
            avatar: null,
            createdAt: '2024-04-12T15:40:00',
            lastLogin: '2024-11-30T12:30:00'
        },
        {
            id: 5,
            name: 'ธนา เจริญสุข',
            email: 'thana@gmail.com',
            role: 'user',
            status: 'active',
            credits: 150,
            registrationMethod: 'google',
            avatar: null,
            createdAt: '2024-05-20T13:25:00',
            lastLogin: '2024-12-20T18:50:00'
        },
        {
            id: 6,
            name: 'นภา ดีมาก',
            email: 'napa@example.com',
            role: 'user',
            status: 'active',
            credits: 75,
            registrationMethod: 'form',
            avatar: null,
            createdAt: '2024-06-08T10:10:00',
            lastLogin: '2024-12-21T07:15:00'
        },
        {
            id: 7,
            name: 'ชัยวัฒน์ สมบูรณ์',
            email: 'chaiwat@line.me',
            role: 'user',
            status: 'active',
            credits: 300,
            registrationMethod: 'line',
            avatar: null,
            createdAt: '2024-07-14T14:30:00',
            lastLogin: '2024-12-20T20:40:00'
        },
        {
            id: 8,
            name: 'มาลี ใจงาม',
            email: 'malee@gmail.com',
            role: 'user',
            status: 'active',
            credits: 120,
            registrationMethod: 'google',
            avatar: null,
            createdAt: '2024-08-22T09:45:00',
            lastLogin: '2024-12-21T06:20:00'
        }
    ];

    // Only show users with role 'user'
    const displayUsers = (users.length > 0 ? users : mockUsers).filter(user => user.role === 'user');

    const filteredUsers = displayUsers.filter(user =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getRegistrationIcon = (method) => {
        switch (method) {
            case 'google':
                return <Chrome className="w-4 h-4" />;
            case 'line':
                return <MessageCircle className="w-4 h-4" />;
            case 'form':
                return <FileText className="w-4 h-4" />;
            default:
                return <Mail className="w-4 h-4" />;
        }
    };

    const getRegistrationBadge = (method) => {
        const badges = {
            google: { bg: 'bg-red-100', text: 'text-red-700', label: 'Google' },
            line: { bg: 'bg-green-100', text: 'text-green-700', label: 'LINE' },
            form: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Form' }
        };
        const badge = badges[method] || badges.form;

        return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text} flex items-center gap-1 w-fit`}>
                {getRegistrationIcon(method)}
                {badge.label}
            </span>
        );
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (status) => {
        return status === 'active' ? (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 flex items-center gap-1 w-fit">
                <CheckCircle className="w-3 h-3" />
                ใช้งาน
            </span>
        ) : (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 flex items-center gap-1 w-fit">
                <XCircle className="w-3 h-3" />
                ไม่ใช้งาน
            </span>
        );
    };

    return (
        <AdminLayout>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">จัดการผู้ใช้</h1>
                    <p className="text-gray-600">จัดการข้อมูลผู้ใช้ทั้งหมดในระบบ ({filteredUsers.length} คน)</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500 rounded-lg">
                            <FileText className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">สมัครผ่าน Form</p>
                            <p className="text-2xl font-bold text-gray-900">{displayUsers.filter(u => u.registrationMethod === 'form').length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 border border-red-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-500 rounded-lg">
                            <Chrome className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">สมัครผ่าน Google</p>
                            <p className="text-2xl font-bold text-gray-900">{displayUsers.filter(u => u.registrationMethod === 'google').length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-500 rounded-lg">
                            <MessageCircle className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">สมัครผ่าน LINE</p>
                            <p className="text-2xl font-bold text-gray-900">{displayUsers.filter(u => u.registrationMethod === 'line').length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-500 rounded-lg">
                            <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">ผู้ใช้ที่ใช้งาน</p>
                            <p className="text-2xl font-bold text-gray-900">{displayUsers.filter(u => u.status === 'active').length}</p>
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
                            placeholder="ค้นหาผู้ใช้..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none outline-none text-sm flex-1 text-gray-700"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors">
                        <Filter className="w-4 h-4" />
                        <span className="text-sm font-medium">ตัวกรอง</span>
                    </button>
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 flex flex-col items-center justify-center">
                    <Loader2 className="w-8 h-8 text-purple-600 animate-spin mb-4" />
                    <p className="text-gray-600">กำลังโหลดข้อมูลผู้ใช้...</p>
                </div>
            )}

            {/* Error State */}
            {error && !loading && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
                    <p className="text-red-700 font-medium">เกิดข้อผิดพลาด: {error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                        ลองใหม่
                    </button>
                </div>
            )}

            {/* Users Table */}
            {!loading && !error && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ผู้ใช้</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">อีเมล</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">บทบาท</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ช่องทางสมัคร</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">สถานะ</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">เครดิต</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">เข้าสู่ระบบล่าสุด</th>
                                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                                            ไม่พบข้อมูลผู้ใช้
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((user) => (
                                        <tr key={user._id || user.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    {user.avatar ? (
                                                        <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-lg object-cover" />
                                                    ) : (
                                                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-semibold">
                                                            {user.name.charAt(0)}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{user.name}</p>
                                                        <p className="text-sm text-gray-500">ID: {user._id?.toString().substring(0, 8) || user.id}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Mail className="w-4 h-4" />
                                                    {user.email}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                                                    ผู้ใช้
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getRegistrationBadge(user.registrationMethod)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getStatusBadge(user.status)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                                {user.credits.toLocaleString()} เครดิต
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {user.lastLogin ? (
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <Calendar className="w-4 h-4" />
                                                        {formatDate(user.lastLogin)}
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-gray-400">ยังไม่เคยเข้าสู่ระบบ</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <div className="relative">
                                                    <button
                                                        onClick={() => setOpenMenuId(openMenuId === user._id ? null : user._id)}
                                                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                                    >
                                                        <MoreVertical className="w-4 h-4" />
                                                    </button>
                                                    {openMenuId === user._id && (
                                                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                                                            <button
                                                                onClick={() => handleEdit(user)}
                                                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 rounded-t-lg"
                                                            >
                                                                <Edit className="w-4 h-4" />
                                                                แก้ไข
                                                            </button>
                                                            {currentUser?.id !== user._id && (
                                                                <button
                                                                    onClick={() => handleDeleteClick(user)}
                                                                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 rounded-b-lg"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                    ลบ
                                                                </button>
                                                            )}
                                                        </div>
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

            {/* Edit User Modal */}
            {showEditModal && editingUser && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-2xl font-bold text-gray-900">แก้ไขข้อมูลผู้ใช้</h2>
                            <button
                                onClick={() => {
                                    setShowEditModal(false);
                                    setEditingUser(null);
                                }}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <form onSubmit={handleUpdate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">ชื่อ-นามสกุล</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    placeholder="กรอกชื่อ-นามสกุล"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">อีเมล</label>
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    placeholder="example@email.com"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">บทบาท</label>
                                <select
                                    value="user"
                                    disabled
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50"
                                >
                                    <option value="user">ผู้ใช้</option>
                                </select>
                                <p className="text-xs text-gray-500 mt-1">หน้านี้จัดการเฉพาะผู้ใช้เท่านั้น</p>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setEditingUser(null);
                                    }}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
                                >
                                    บันทึก
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && deleteUser && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-2xl font-bold text-gray-900">ยืนยันการลบ</h2>
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeleteUser(null);
                                }}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>
                        <div className="mb-6">
                            <p className="text-gray-600 mb-2">
                                คุณต้องการลบผู้ใช้ <span className="font-semibold text-gray-900">{deleteUser.name}</span> หรือไม่?
                            </p>
                            <p className="text-sm text-gray-500">
                                อีเมล: {deleteUser.email}
                            </p>
                            <p className="text-sm text-red-600 mt-2">
                                ⚠️ การกระทำนี้ไม่สามารถยกเลิกได้
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeleteUser(null);
                                }}
                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={handleDelete}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                            >
                                ลบ
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};
