import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import axiosInstance from '../../services/axios';
import Swal from 'sweetalert2';
import coverImage from '../../assets/coverlog.jpg';

export const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await axiosInstance.post('/auth/forgot-password', { email });
            
            if (response.data.success) {
                setIsSuccess(true);
                Swal.fire({
                    icon: 'success',
                    title: 'ส่งอีเมลสำเร็จ!',
                    text: response.data.message,
                    confirmButtonColor: '#9333ea'
                });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || 'ไม่สามารถส่งอีเมลได้ กรุณาลองใหม่อีกครั้ง',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setIsLoading(false);
        }
    };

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
                        <p className="text-sm font-medium mb-3 text-gray-800 drop-shadow-sm">ลืมรหัสผ่าน?</p>
                        <h2 className="text-4xl font-bold leading-tight mb-4 drop-shadow-sm text-gray-900">
                            ไม่ต้องกังวล<br />
                            เราจะช่วยคุณ<br />
                            รีเซ็ตรหัสผ่าน
                        </h2>
                        <p className="text-base text-gray-700 leading-relaxed drop-shadow-sm">
                            กรอกอีเมลของคุณเพื่อรับลิงก์รีเซ็ตรหัสผ่าน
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
                            <Mail className="w-7 h-7" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">ลืมรหัสผ่าน</h1>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <div className="hidden lg:block mb-6">
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">ลืมรหัสผ่าน</h1>
                            <p className="text-sm text-gray-600">กรอกอีเมลเพื่อรับลิงก์รีเซ็ตรหัสผ่าน</p>
                        </div>

                        {isSuccess ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                                    <CheckCircle className="w-8 h-8 text-green-600" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900 mb-2">ส่งอีเมลสำเร็จ!</h2>
                                <p className="text-gray-600 mb-6">
                                    เราได้ส่งลิงก์รีเซ็ตรหัสผ่านไปยัง<br />
                                    <span className="font-semibold text-gray-900">{email}</span>
                                </p>
                                <p className="text-sm text-gray-500 mb-6">
                                    กรุณาตรวจสอบอีเมลของคุณและคลิกลิงก์เพื่อรีเซ็ตรหัสผ่าน<br />
                                    ลิงก์จะหมดอายุใน 10 นาที
                                </p>
                                <div className="space-y-3">
                                    <Button
                                        onClick={() => navigate('/login')}
                                        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-3 rounded-xl font-semibold"
                                    >
                                        กลับไปหน้าเข้าสู่ระบบ
                                    </Button>
                                    <button
                                        onClick={() => setIsSuccess(false)}
                                        className="w-full text-sm text-purple-600 hover:text-purple-700 font-semibold"
                                    >
                                        ส่งอีเมลอีกครั้ง
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                                        อีเมล
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail className="w-5 h-5 text-gray-400" />
                                        </div>
                                        <input
                                            id="email"
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="example@email.com"
                                            required
                                            disabled={isLoading}
                                            className="w-full pl-10 pr-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                        />
                                    </div>
                                    <p className="mt-2 text-xs text-gray-500">
                                        เราจะส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลนี้
                                    </p>
                                </div>

                                <Button
                                    type="submit"
                                    fullWidth
                                    isLoading={isLoading}
                                    className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-3 rounded-xl font-semibold shadow-lg shadow-purple-500/50 hover:shadow-xl transition-all"
                                >
                                    ส่งลิงก์รีเซ็ตรหัสผ่าน
                                </Button>
                            </form>
                        )}

                        <div className="mt-6 pt-6 border-t border-gray-200 text-center">
                            <Link
                                to="/login"
                                className="inline-flex items-center gap-2 text-sm font-semibold text-purple-600 hover:text-purple-700 hover:underline"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                กลับไปหน้าเข้าสู่ระบบ
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


