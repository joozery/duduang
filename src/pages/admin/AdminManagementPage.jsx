import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
    Search,
    Filter,
    Plus,
    MoreVertical,
    Edit,
    Trash2,
    Shield,
    Mail,
    Calendar,
    CheckCircle,
    XCircle,
    Lock
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Swal from 'sweetalert2';

const PERMISSION_MODULES = [
    { id: 'dashboard', label: 'หน้าแดชบอร์ด' },
    { id: 'users', label: 'จัดการผู้ใช้งาน' },
    { id: 'advisors', label: 'จัดการหมอดู' },
    { id: 'reviews', label: 'จัดการรีวิว' },
    { id: 'payments', label: 'จัดการการเงิน/เครดิต' },
    { id: 'reports', label: 'ดูรายงานสรุป' },
    { id: 'content', label: 'จัดการบทความ/เนื้อหา' },
    { id: 'settings', label: 'ตั้งค่าเว็บไซต์' },
    { id: 'admins', label: 'จัดการผู้ดูแลระบบ', danger: true },
];

export const AdminManagementPage = () => {
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingAdmin, setEditingAdmin] = useState(null);

    // Initial state with empty permissions
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        permissions: {}
    });

    useEffect(() => {
        fetchAdmins();
    }, []);

    const fetchAdmins = async () => {
        try {
            setLoading(true);
            setError('');
            const token = localStorage.getItem('token');
            if (!token) {
                setError('กรุณาเข้าสู่ระบบใหม่');
                setLoading(false);
                return;
            }

            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5008/api'}/users?role=admin`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) throw new Error('ไม่สามารถโหลดข้อมูลได้');

            const data = await response.json();
            let adminsList = [];
            if (Array.isArray(data)) adminsList = data;
            else if (data.users && Array.isArray(data.users)) adminsList = data.users;
            else if (data.data && Array.isArray(data.data)) adminsList = data.data;

            setAdmins(adminsList);
        } catch (err) {
            console.error('Error fetching admins:', err);
            setError(err.message || 'ไม่สามารถโหลดข้อมูลผู้ดูแลระบบได้');
        } finally {
            setLoading(false);
        }
    };

    const handlePermissionChange = (moduleId, action, checked) => {
        setFormData(prev => ({
            ...prev,
            permissions: {
                ...prev.permissions,
                [moduleId]: {
                    ...(prev.permissions[moduleId] || {}),
                    [action]: checked
                }
            }
        }));
    };

    const handleSelectAllPermissions = (checked) => {
        if (!checked) {
            setFormData(prev => ({ ...prev, permissions: {} }));
            return;
        }

        const allPerms = {};
        PERMISSION_MODULES.forEach(mod => {
            allPerms[mod.id] = { view: true, edit: true, delete: true };
        });
        setFormData(prev => ({ ...prev, permissions: allPerms }));
    };

    const handleAddAdmin = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5008/api'}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...formData,
                    role: 'admin'
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'ไม่สามารถเพิ่มผู้ดูแลระบบได้');
            }

            await fetchAdmins();
            setShowAddModal(false);
            setFormData({ name: '', email: '', password: '', permissions: {} });

            Swal.fire({
                icon: 'success',
                title: 'สำเร็จ!',
                text: 'เพิ่มผู้ดูแลระบบสำเร็จ',
                confirmButtonColor: '#9333ea',
                timer: 2000
            });
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: err.message,
                confirmButtonColor: '#9333ea'
            });
        }
    };

    const handleDeleteAdmin = async (adminId) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: 'คุณแน่ใจหรือไม่ที่จะลบผู้ดูแลระบบนี้?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            confirmButtonText: 'ใช่, ลบเลย!',
            cancelButtonText: 'ยกเลิก'
        });

        if (!result.isConfirmed) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5008/api'}/users/${adminId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) throw new Error('ไม่สามารถลบได้');

            await fetchAdmins();
            Swal.fire({
                icon: 'success',
                title: 'ลบสำเร็จ!',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: err.message
            });
        }
    };

    const handleEditAdmin = (admin) => {
        setEditingAdmin(admin);
        // Transform permissions from API (Map or Object) to local state format
        // API returns a Map-like object in permissions field
        setFormData({
            name: admin.name,
            email: admin.email,
            password: '',
            permissions: admin.permissions || {}
        });
        setShowEditModal(true);
    };

    const handleUpdateAdmin = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const updateData = {
                name: formData.name,
                email: formData.email,
                permissions: formData.permissions
            };

            if (formData.password) updateData.password = formData.password;

            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5008/api'}/users/${editingAdmin._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updateData)
            });

            if (!response.ok) throw new Error('ไม่สามารถอัปเดตข้อมูลได้');

            await fetchAdmins();
            setShowEditModal(false);
            setEditingAdmin(null);
            setFormData({ name: '', email: '', password: '', permissions: {} });

            Swal.fire({
                icon: 'success',
                title: 'สำเร็จ!',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: err.message
            });
        }
    };

    const filteredAdmins = Array.isArray(admins)
        ? admins.filter(admin =>
            admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            admin.email?.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : [];

    // Helper to render Permission Table
    const renderPermissionTable = () => (
        <div className="mt-6 border-t pt-4">
            <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-gray-500" />
                    กำหนดสิทธิ์การเข้าถึง (Permissions)
                </h3>
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer hover:text-purple-600">
                    <input
                        type="checkbox"
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                        onChange={(e) => handleSelectAllPermissions(e.target.checked)}
                    />
                    เลือกทั้งหมด
                </label>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden max-h-60 overflow-y-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 sticky top-0">
                        <tr>
                            <th className="p-3 text-left font-semibold text-gray-600 border-b">เมนู / ส่วนงาน</th>
                            <th className="p-3 text-center font-semibold text-gray-600 border-b w-20">ดู</th>
                            <th className="p-3 text-center font-semibold text-gray-600 border-b w-20">แก้ไข</th>
                            <th className="p-3 text-center font-semibold text-gray-600 border-b w-20">ลบ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {PERMISSION_MODULES.map(module => {
                            const perms = formData.permissions[module.id] || {};
                            return (
                                <tr key={module.id} className="hover:bg-gray-50">
                                    <td className="p-3 font-medium text-gray-700">
                                        {module.label}
                                        {module.danger && <span className="ml-2 text-[10px] text-red-500 bg-red-50 px-1.5 py-0.5 rounded border border-red-100">สำคัญ</span>}
                                    </td>
                                    <td className="p-3 text-center">
                                        <input type="checkbox"
                                            checked={!!perms.view}
                                            onChange={(e) => handlePermissionChange(module.id, 'view', e.target.checked)}
                                            className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                        />
                                    </td>
                                    <td className="p-3 text-center">
                                        <input type="checkbox"
                                            checked={!!perms.edit}
                                            onChange={(e) => handlePermissionChange(module.id, 'edit', e.target.checked)}
                                            disabled={!perms.view} // Cannot edit if cannot view
                                            className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 disabled:opacity-30"
                                        />
                                    </td>
                                    <td className="p-3 text-center">
                                        <input type="checkbox"
                                            checked={!!perms.delete}
                                            onChange={(e) => handlePermissionChange(module.id, 'delete', e.target.checked)}
                                            disabled={!perms.view}
                                            className="rounded border-gray-300 text-red-600 focus:ring-red-500 disabled:opacity-30"
                                        />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <p className="text-xs text-gray-500 mt-2">* ต้องเลือก "ดู" ก่อนจึงจะเลือก "แก้ไข" หรือ "ลบ" ได้</p>
        </div>
    );

    return (
        <AdminLayout>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">จัดการผู้ดูแลระบบ</h1>
                    <p className="text-gray-600">จัดการบัญชีและสิทธิ์การเข้าถึงของผู้ดูแลระบบ</p>
                </div>
                <button
                    onClick={() => {
                        setFormData({ name: '', email: '', password: '', permissions: {} });
                        setShowAddModal(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
                >
                    <Plus className="w-4 h-4" />
                    <span>เพิ่มผู้ดูแลระบบ</span>
                </button>
            </div>

            {/* Error & Search UI (Same as before) */}
            {error && <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-red-700">{error}</div>}

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
                <div className="flex gap-3">
                    <div className="flex-1 flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                        <Search className="w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="ค้นหา..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none outline-none text-sm flex-1 text-gray-700"
                        />
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="text-center p-12"><div className="animate-spin w-8 h-8 boundary-purple-600 rounded-full mx-auto"></div></div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">ผู้ดูแลระบบ</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">อีเมล</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">สิทธิ์ (Permissions)</th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredAdmins.map(admin => (
                                <tr key={admin._id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">
                                                <Shield className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-semibold">{admin.name}</p>
                                                <p className="text-xs text-gray-500">ID: {admin._id.slice(-6)}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{admin.email}</td>
                                    <td className="px-6 py-4">
                                        {/* Show simple badge logic for perms */}
                                        {(!admin.permissions || Object.keys(admin.permissions).length === 0) ? (
                                            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Super Admin (Full)</span>
                                        ) : (
                                            <div className="flex flex-wrap gap-1">
                                                {Object.entries(admin.permissions).filter(([_, p]) => p.view).slice(0, 3).map(([key]) => (
                                                    <span key={key} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded border border-gray-200">
                                                        {PERMISSION_MODULES.find(m => m.id === key)?.label || key}
                                                    </span>
                                                ))}
                                                {Object.entries(admin.permissions).filter(([_, p]) => p.view).length > 3 && (
                                                    <span className="text-xs text-gray-500 pt-0.5">+{Object.entries(admin.permissions).filter(([_, p]) => p.view).length - 3} more</span>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => handleEditAdmin(admin)} className="p-2 text-blue-600 hover:bg-blue-50 rounded"><Edit className="w-4 h-4" /></button>
                                            <button onClick={() => handleDeleteAdmin(admin._id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal Templates */}
            {(showAddModal || showEditModal) && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">
                            {showAddModal ? 'เพิ่มผู้ดูแลระบบใหม่' : 'แก้ไขข้อมูลผู้ดูแลระบบ'}
                        </h2>
                        <form onSubmit={showAddModal ? handleAddAdmin : handleUpdateAdmin} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ-นามสกุล</label>
                                    <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล</label>
                                    <input type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {showAddModal ? 'รหัสผ่าน' : 'รหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)'}
                                </label>
                                <input type="password" required={showAddModal} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
                            </div>

                            {/* Permission Table */}
                            {renderPermissionTable()}

                            <div className="flex gap-3 pt-4 border-t mt-4">
                                <button type="button" onClick={() => { setShowAddModal(false); setShowEditModal(false); }} className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">ยกเลิก</button>
                                <button type="submit" className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg">บันทึก</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};
