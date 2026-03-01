import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Lock, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import axiosInstance from '../../services/axios';
import Swal from 'sweetalert2';
import coverImage from '../../assets/coverlog.jpg';

export const ResetPasswordPage = () => {
    const { resetToken } = useParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isValidating, setIsValidating] = useState(true);
    const [isValid, setIsValid] = useState(false);

    useEffect(() => {
        // Validate token on mount
        validateToken();
    }, [resetToken]);

    const validateToken = async () => {
        // We'll validate when user submits, but we can show a message
        setIsValidating(false);
        setIsValid(true); // Assume valid for now, will be validated on submit
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (password.length < 6) {
            Swal.fire({
                icon: 'error',
                title: 'รหัสผ่านสั้นเกินไป',
                text: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        if (password !== confirmPassword) {
            Swal.fire({
                icon: 'error',
                title: 'รหัสผ่านไม่ตรงกัน',
                text: 'กรุณายืนยันรหัสผ่านให้ตรงกัน',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        setIsLoading(true);

        try {
            const response = await axiosInstance.put(`/auth/reset-password/${resetToken}`, { password });
            
            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'รีเซ็ตรหัสผ่านสำเร็จ!',
                    text: 'คุณสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้แล้ว',
                    confirmButtonColor: '#9333ea'
                }).then(() => {
                    navigate('/login');
                });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || 'ไม่สามารถรีเซ็ตรหัสผ่านได้ Token อาจหมดอายุแล้ว',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const passwordStrength = () => {
        if (password.length === 0) return { strength: 0, text: '', color: '' };
        if (password.length < 6) return { strength: 1, text: 'อ่อน', color: 'text-red-600' };
        if (password.length < 8) return { strength: 2, text: 'ปานกลาง', color: 'text-yellow-600' };
        return { strength: 3, text: 'แข็งแรง', color: 'text-green-600' };
    };

    const strength = passwordStrength();

    if (isValidating) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-600">กำลังตรวจสอบ...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex bg-white">
            {/* Left Side - Image Branding */}
            <div className="hidden lg:flex lg:w-1/2 p-8 bg-gray-100">
                <div
                    className="relative w-full rounded-3xl overflow-hidden shadow-2xl"
                    style={{
                        backgroundImage: `url(${coverImage})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                >
                    <div className="relative z-10 flex flex-col justify-end h-full px-12 pb-16">
                        <p className="text-sm font-medium mb-3 text-gray-800 drop-shadow-sm">รีเซ็ตรหัสผ่าน</p>
                        <h2 className="text-4xl font-bold leading-tight mb-4 drop-shadow-sm text-gray-900">
                            ตั้งรหัสผ่านใหม่<br />
                            เพื่อความปลอดภัย<br />
                            ของบัญชีคุณ
                        </h2>
                        <p className="text-base text-gray-700 leading-relaxed drop-shadow-sm">
                            กรุณาตั้งรหัสผ่านใหม่ที่แข็งแรงและจำง่าย
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="lg:hidden text-center mb-8">
                        <div className="w-14 h-14 mx-auto mb-4 flex items-center justify-center bg-gradient-to-br from-purple-600 to-indigo-700 rounded-2xl text-white shadow-lg">
                            <Lock className="w-7 h-7" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">รีเซ็ตรหัสผ่าน</h1>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <div className="hidden lg:block mb-6">
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">รีเซ็ตรหัสผ่าน</h1>
                            <p className="text-sm text-gray-600">ตั้งรหัสผ่านใหม่สำหรับบัญชีของคุณ</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                                    รหัสผ่านใหม่
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="w-5 h-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="อย่างน้อย 6 ตัวอักษร"
                                        required
                                        disabled={isLoading}
                                        className="w-full pl-10 pr-12 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {password.length > 0 && (
                                    <div className="mt-2">
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full transition-all ${
                                                        strength.strength === 1 ? 'bg-red-500 w-1/3' :
                                                        strength.strength === 2 ? 'bg-yellow-500 w-2/3' :
                                                        strength.strength === 3 ? 'bg-green-500 w-full' : ''
                                                    }`}
                                                />
                                            </div>
                                            <span className={`text-xs font-medium ${strength.color}`}>
                                                {strength.text}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                                    ยืนยันรหัสผ่านใหม่
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="w-5 h-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="ยืนยันรหัสผ่าน"
                                        required
                                        disabled={isLoading}
                                        className="w-full pl-10 pr-12 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {confirmPassword.length > 0 && (
                                    <div className="mt-2 flex items-center gap-2">
                                        {password === confirmPassword ? (
                                            <>
                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                <span className="text-xs text-green-600">รหัสผ่านตรงกัน</span>
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="w-4 h-4 text-red-600" />
                                                <span className="text-xs text-red-600">รหัสผ่านไม่ตรงกัน</span>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-xs text-blue-800">
                                    <strong>💡 คำแนะนำ:</strong> ใช้รหัสผ่านที่แข็งแรง ประกอบด้วยตัวอักษร ตัวเลข และอักขระพิเศษ
                                </p>
                            </div>

                            <Button
                                type="submit"
                                fullWidth
                                isLoading={isLoading}
                                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-3 rounded-xl font-semibold shadow-lg shadow-purple-500/50 hover:shadow-xl transition-all"
                            >
                                รีเซ็ตรหัสผ่าน
                            </Button>
                        </form>

                        <div className="mt-6 pt-6 border-t border-gray-200 text-center">
                            <Link
                                to="/login"
                                className="text-sm font-semibold text-purple-600 hover:text-purple-700 hover:underline"
                            >
                                กลับไปหน้าเข้าสู่ระบบ
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


