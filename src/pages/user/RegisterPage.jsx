import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../contexts/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import axiosInstance from '../../services/axios';
import {
    UserPlus,
    Mail,
    Lock,
    Phone,
    User,
    Chrome,
    Eye,
    EyeOff
} from 'lucide-react';
import { isValidEmail, isValidPhone, isValidPassword } from '../../utils/helpers';
import coverImage from '../../assets/coverlog.jpg';

export const RegisterPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
    });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [generalError, setGeneralError] = useState('');

    const { register, socialLogin, loginDirectly } = useAuth();
    const navigate = useNavigate();

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'กรุณากรอกชื่อ-นามสกุล';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'กรุณากรอกอีเมล';
        } else if (!isValidEmail(formData.email)) {
            newErrors.email = 'รูปแบบอีเมลไม่ถูกต้อง';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'กรุณากรอกเบอร์โทรศัพท์';
        } else if (!isValidPhone(formData.phone)) {
            newErrors.phone = 'รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง (เช่น 0812345678)';
        }

        if (!formData.password) {
            newErrors.password = 'กรุณากรอกรหัสผ่าน';
        } else if (!isValidPassword(formData.password)) {
            newErrors.password = 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร ประกอบด้วยตัวพิมพ์ใหญ่ พิมพ์เล็ก และตัวเลข';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'กรุณายืนยันรหัสผ่าน';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'รหัสผ่านไม่ตรงกัน';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when user types
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setGeneralError('');

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        try {
            await register({
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                role: 'user',
            });
            navigate('/');
        } catch (error) {
            console.error('Registration error:', error);
            console.error('Error response:', error.response);
            console.error('Error message:', error.response?.data?.message);

            // Show detailed error message from backend
            const errorMessage = error.response?.data?.message || 'การสมัครสมาชิกล้มเหลว กรุณาลองใหม่อีกครั้ง';
            setGeneralError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSocialRegister = async (provider) => {
        setGeneralError('');
        setIsLoading(true);

        try {
            await socialLogin(provider);
            navigate('/');
        } catch (error) {
            setGeneralError(`ลงทะเบียนด้วย ${provider} ล้มเหลว`);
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
                    {/* Content */}
                    <div className="relative z-10 flex flex-col justify-end h-full px-12 pb-16">
                        <p className="text-sm font-medium mb-3 text-gray-800 drop-shadow-sm">เริ่มต้นง่ายๆ</p>
                        <h2 className="text-4xl font-bold leading-tight drop-shadow-sm text-gray-900">
                            ค้นพบเส้นทางชีวิต<br />
                            ที่ใช่สำหรับคุณ<br />
                            กับหมอดูมืออาชีพ
                        </h2>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="lg:hidden text-center mb-8">
                        <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center bg-gradient-to-br from-purple-600 to-indigo-700 rounded-2xl text-white">
                            <UserPlus className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl shadow-xl p-8">
                        {/* Header */}
                        <div className="mb-8">
                            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                            </div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">สมัครสมาชิก</h1>
                            <p className="text-sm text-gray-500 leading-relaxed">
                                เข้าถึงบริการหมอดูและคำปรึกษาได้ทุกที่ทุกเวลา<br className="hidden sm:block" />
                                พร้อมเก็บข้อมูลทุกอย่างไว้ในที่เดียว
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {generalError && (
                                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                    <span>{generalError}</span>
                                </div>
                            )}

                            {/* Name */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    ชื่อ - นามสกุล
                                </label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="เช่น สมชาย ใจดี"
                                    required
                                    disabled={isLoading}
                                    className="w-full px-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                />
                                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                            </div>

                            {/* Email & Phone */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        อีเมล
                                    </label>
                                    <input
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="example@email.com"
                                        required
                                        disabled={isLoading}
                                        className="w-full px-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                    />
                                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        เบอร์โทร
                                    </label>
                                    <input
                                        name="phone"
                                        type="tel"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="0812345678"
                                        required
                                        disabled={isLoading}
                                        className="w-full px-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                    />
                                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    รหัสผ่าน
                                </label>
                                <div className="relative">
                                    <input
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        required
                                        disabled={isLoading}
                                        className="w-full px-4 py-3 pr-10 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
                            </div>

                            {/* Confirm Password */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    ยืนยันรหัสผ่าน
                                </label>
                                <div className="relative">
                                    <input
                                        name="confirmPassword"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        required
                                        disabled={isLoading}
                                        className="w-full px-4 py-3 pr-10 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>}
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-3.5 rounded-xl font-semibold shadow-lg shadow-purple-500/50 hover:shadow-xl transition-all disabled:opacity-50"
                            >
                                {isLoading ? 'กำลังสมัคร...' : 'เริ่มต้นใช้งาน'}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-200" />
                            </div>
                            <div className="relative flex justify-center text-xs">
                                <span className="px-3 bg-white text-gray-400 font-medium">หรือเข้าสู่ระบบด้วย (จะสร้างบัญชีอัตโนมัติ)</span>
                            </div>
                        </div>

                        {/* Social Buttons */}
                        <div className="grid grid-cols-2 gap-3 items-center">
                            <div className="flex justify-center w-full">
                                <GoogleLogin
                                    onSuccess={async (credentialResponse) => {
                                        try {
                                            const res = await axiosInstance.post('/auth/google', {
                                                credential: credentialResponse.credential,
                                                role: 'user' // Default role for registration
                                            });
                                            if (res.data.success) {
                                                loginDirectly(res.data.user, res.data.token);
                                                window.location.href = '/';
                                            }
                                        } catch (err) {
                                            setGeneralError(err.response?.data?.message || 'Google Register Failed');
                                        }
                                    }}
                                    onError={() => {
                                        setGeneralError('Google Register Failed');
                                    }}
                                    type="standard"
                                    shape="rectangular"
                                    theme="outline"
                                    size="large"
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() => handleSocialRegister('line')}
                                disabled={isLoading}
                                className="flex items-center justify-center gap-2 h-[40px] px-4 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-all disabled:opacity-50 w-full"
                            >
                                <svg className="w-5 h-5 text-[#00B900]" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                                </svg>
                                <span className="text-sm font-medium text-[#00B900]">LINE Login</span>
                            </button>
                        </div>

                        {/* Footer */}
                        <div className="mt-6 text-center">
                            <p className="text-sm text-gray-600">
                                มีบัญชีอยู่แล้ว?{' '}
                                <Link to="/login" className="font-semibold text-purple-600 hover:text-purple-700 hover:underline">
                                    เข้าสู่ระบบ
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
