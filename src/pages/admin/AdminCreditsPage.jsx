import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Search, Plus, Wallet, User, Mail, CreditCard, Loader2, CheckCircle, XCircle, TrendingUp, DollarSign, Users } from 'lucide-react';
import axiosInstance from '../../services/axios';
import { connectSocket } from '../../services/socket';
import Swal from 'sweetalert2';

export const AdminCreditsPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showTopUpModal, setShowTopUpModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [topUpAmount, setTopUpAmount] = useState('');
    const [topUpNote, setTopUpNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Predefined credit packages
    const creditPackages = [
        { amount: 100, label: '100 เครดิต', popular: false },
        { amount: 500, label: '500 เครดิต', popular: true },
        { amount: 1000, label: '1,000 เครดิต', popular: false },
        { amount: 2000, label: '2,000 เครดิต', popular: false },
        { amount: 5000, label: '5,000 เครดิต', popular: false },
    ];

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await axiosInstance.get('/users?role=user');

            if (response.data.success) {
                const mappedUsers = response.data.users
                    .filter(user => user.role === 'user')
                    .map((user) => ({
                        id: user._id,
                        _id: user._id,
                        name: user.name || 'ไม่มีชื่อ',
                        email: user.email || '',
                        credits: user.credits || 0,
                        avatar: user.avatar || null,
                        createdAt: user.createdAt || new Date().toISOString(),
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

    const handleOpenTopUp = (user) => {
        setSelectedUser(user);
        setTopUpAmount('');
        setTopUpNote('');
        setShowTopUpModal(true);
    };

    const handleTopUp = async () => {
        if (!topUpAmount || parseFloat(topUpAmount) <= 0) {
            Swal.fire({
                icon: 'warning',
                title: 'กรุณากรอกจำนวนเงิน',
                text: 'จำนวนเงินต้องมากกว่า 0',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const amount = parseFloat(topUpAmount);
            const currentCredits = selectedUser.credits || 0;
            const newCredits = currentCredits + amount;

            const response = await axiosInstance.put(`/users/${selectedUser._id}`, {
                credits: newCredits,
                note: topUpNote || `Admin เติมเครดิต ${amount} เครดิต`
            });

            if (response.data.success) {
                // Emit socket event to notify the user (if they're online)
                try {
                    const socket = connectSocket();
                    socket.emit('admin-credits-added', {
                        userId: selectedUser._id,
                        credits: newCredits,
                        amount: amount
                    });
                } catch (socketError) {
                    console.error('Error emitting socket event:', socketError);
                    // Don't fail if socket emit fails
                }

                Swal.fire({
                    icon: 'success',
                    title: 'เติมเครดิตสำเร็จ!',
                    html: `
                        <div class="text-left space-y-2">
                            <p><strong>ผู้ใช้:</strong> ${selectedUser.name}</p>
                            <p><strong>จำนวนเงิน:</strong> ${amount.toLocaleString()} เครดิต</p>
                            <p><strong>เครดิตเดิม:</strong> ${currentCredits.toLocaleString()} เครดิต</p>
                            <p><strong>เครดิตใหม่:</strong> ${newCredits.toLocaleString()} เครดิต</p>
                        </div>
                    `,
                    confirmButtonColor: '#9333ea',
                    timer: 3000
                });

                setShowTopUpModal(false);
                setSelectedUser(null);
                setTopUpAmount('');
                setTopUpNote('');
                fetchUsers(); // Refresh user list
            } else {
                throw new Error(response.data.message || 'ไม่สามารถเติมเครดิตได้');
            }
        } catch (error) {
            console.error('Error topping up credits:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || error.message || 'ไม่สามารถเติมเครดิตได้',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredUsers = users.filter(user =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalCredits = users.reduce((sum, user) => sum + (user.credits || 0), 0);
    const averageCredits = users.length > 0 ? Math.round(totalCredits / users.length) : 0;

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
                    <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">เติมเครดิตให้ผู้ใช้</h1>
                    <p className="text-gray-600">จัดการและเติมเครดิตให้กับผู้ใช้ในระบบ</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white">
                            <Users className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">ผู้ใช้ทั้งหมด</p>
                            <p className="text-2xl font-bold text-gray-900">{users.length.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-white">
                            <Wallet className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">เครดิตรวมทั้งหมด</p>
                            <p className="text-2xl font-bold text-gray-900">{totalCredits.toLocaleString()} เครดิต</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">เครดิตเฉลี่ย</p>
                            <p className="text-2xl font-bold text-gray-900">{averageCredits.toLocaleString()} เครดิต</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="ค้นหาด้วยชื่อหรืออีเมล..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    />
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ผู้ใช้</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">อีเมล</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">เครดิตปัจจุบัน</th>
                                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                                        ไม่พบข้อมูลผู้ใช้
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                {user.avatar ? (
                                                    <img
                                                        src={user.avatar}
                                                        alt={user.name}
                                                        className="w-10 h-10 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold">
                                                        {user.name.charAt(0)}
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-semibold text-gray-900">{user.name}</p>
                                                    {user.phone && (
                                                        <p className="text-sm text-gray-500">{user.phone}</p>
                                                    )}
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
                                            <div className="flex items-center gap-2">
                                                <Wallet className="w-4 h-4 text-green-600" />
                                                <span className={`font-bold ${user.credits > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                                                    {user.credits.toLocaleString()} เครดิต
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <button
                                                onClick={() => handleOpenTopUp(user)}
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/30 transition-all font-semibold text-sm"
                                            >
                                                <Plus className="w-4 h-4" />
                                                เติมเครดิต
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Top Up Modal */}
            {showTopUpModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 my-8 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">เติมเครดิต</h2>
                            <button
                                onClick={() => setShowTopUpModal(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>

                        {/* User Info */}
                        <div className="bg-purple-50 rounded-xl p-4 mb-6">
                            <div className="flex items-center gap-3">
                                {selectedUser.avatar ? (
                                    <img
                                        src={selectedUser.avatar}
                                        alt={selectedUser.name}
                                        className="w-12 h-12 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold">
                                        {selectedUser.name.charAt(0)}
                                    </div>
                                )}
                                <div>
                                    <p className="font-bold text-gray-900">{selectedUser.name}</p>
                                    <p className="text-sm text-gray-600">{selectedUser.email}</p>
                                </div>
                            </div>
                            <div className="mt-3 pt-3 border-t border-purple-200">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">เครดิตปัจจุบัน:</span>
                                    <span className="font-bold text-gray-900">{selectedUser.credits.toLocaleString()} เครดิต</span>
                                </div>
                            </div>
                        </div>

                        {/* Credit Packages */}
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-3">แพ็กเกจเครดิต</label>
                            <div className="grid grid-cols-2 gap-2">
                                {creditPackages.map((pkg) => (
                                    <button
                                        key={pkg.amount}
                                        onClick={() => setTopUpAmount(pkg.amount.toString())}
                                        className={`p-3 rounded-lg border-2 transition-all ${topUpAmount === pkg.amount.toString()
                                                ? 'border-purple-600 bg-purple-50'
                                                : 'border-gray-200 hover:border-purple-300'
                                            } ${pkg.popular ? 'ring-2 ring-purple-200' : ''}`}
                                    >
                                        <p className={`font-bold ${topUpAmount === pkg.amount.toString() ? 'text-purple-600' : 'text-gray-900'}`}>
                                            {pkg.label}
                                        </p>
                                        {pkg.popular && (
                                            <span className="text-xs text-purple-600 font-semibold">ยอดนิยม</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Custom Amount */}
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">หรือระบุจำนวนเอง</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="number"
                                    value={topUpAmount}
                                    onChange={(e) => setTopUpAmount(e.target.value)}
                                    placeholder="0"
                                    min="1"
                                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                                />
                            </div>
                        </div>

                        {/* Note */}
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">หมายเหตุ (ไม่บังคับ)</label>
                            <textarea
                                value={topUpNote}
                                onChange={(e) => setTopUpNote(e.target.value)}
                                placeholder="เช่น เติมเครดิตสำหรับโปรโมชั่น..."
                                rows="3"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                            />
                        </div>

                        {/* Preview */}
                        {topUpAmount && parseFloat(topUpAmount) > 0 && (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm text-gray-600">เครดิตเดิม:</span>
                                    <span className="font-bold text-gray-900">{selectedUser.credits.toLocaleString()} เครดิต</span>
                                </div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm text-gray-600">เติมเพิ่ม:</span>
                                    <span className="font-bold text-green-600">+{parseFloat(topUpAmount).toLocaleString()} เครดิต</span>
                                </div>
                                <div className="flex justify-between items-center pt-2 border-t border-green-200">
                                    <span className="text-sm font-semibold text-gray-700">เครดิตใหม่:</span>
                                    <span className="text-lg font-bold text-green-600">
                                        {(selectedUser.credits + parseFloat(topUpAmount)).toLocaleString()} เครดิต
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowTopUpModal(false)}
                                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={handleTopUp}
                                disabled={!topUpAmount || parseFloat(topUpAmount) <= 0 || isSubmitting}
                                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        กำลังเติม...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-4 h-4" />
                                        ยืนยันเติมเครดิต
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

