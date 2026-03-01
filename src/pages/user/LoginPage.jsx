import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { LogIn, Mail, Lock, Chrome, Eye, EyeOff } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import axiosInstance from '../../services/axios';
import Swal from 'sweetalert2';
import coverImage from '../../assets/coverlog.jpg';
import lineLogo from '../../assets/logoline.png';

export const LoginPage = () => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const { login, socialLogin, loginDirectly } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const result = await login({ identifier, password, rememberMe });

            // Redirect based on role
            if (result?.user?.role === 'admin') {
                navigate('/admin/dashboard');
            } else if (result?.user?.role === 'advisor') {
                navigate('/advisor-dashboard');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.message || 'เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSocialLogin = async (provider) => {
        setError('');
        setIsLoading(true);

        try {
            await socialLogin(provider);
            navigate('/');
        } catch (err) {
            setError(`เข้าสู่ระบบด้วย ${provider} ไม่สำเร็จ`);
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
                        <p className="text-sm font-medium mb-3 text-gray-800 drop-shadow-sm">ยินดีต้อนรับกลับมา</p>
                        <h2 className="text-4xl font-bold leading-tight mb-4 drop-shadow-sm text-gray-900">
                            เข้าสู่ระบบเพื่อเริ่มต้น<br />
                            การปรึกษากับหมอดู<br />
                            มืออาชีพ
                        </h2>
                        <p className="text-base text-gray-700 leading-relaxed drop-shadow-sm">
                            พร้อมให้บริการคุณตลอด 24 ชั่วโมง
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
                            <LogIn className="w-7 h-7" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">เข้าสู่ระบบ</h1>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <div className="hidden lg:block mb-6">
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">เข้าสู่ระบบ</h1>
                            <p className="text-sm text-gray-600">กรอกข้อมูลเพื่อเข้าสู่ระบบ</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {error && (
                                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                    <span>{error}</span>
                                </div>
                            )}

                            <div>
                                <label htmlFor="identifier" className="block text-sm font-semibold text-gray-700 mb-2">
                                    อีเมลหรือเบอร์โทรศัพท์
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Mail className="w-5 h-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="identifier"
                                        type="text"
                                        value={identifier}
                                        onChange={(e) => setIdentifier(e.target.value)}
                                        placeholder="example@email.com"
                                        required
                                        disabled={isLoading}
                                        className="w-full pl-10 pr-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                                    รหัสผ่าน
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="w-5 h-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        required
                                        disabled={isLoading}
                                        className="w-full pl-10 pr-12 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        disabled={isLoading}
                                        className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-2 focus:ring-purple-500"
                                    />
                                    <span className="text-sm text-gray-600 group-hover:text-gray-900">จดจำฉันไว้</span>
                                </label>
                                <Link to="/forgot-password" className="text-sm font-semibold text-purple-600 hover:text-purple-700 hover:underline">
                                    ลืมรหัสผ่าน?
                                </Link>
                            </div>

                            <Button
                                type="submit"
                                fullWidth
                                isLoading={isLoading}
                                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-3 rounded-xl font-semibold shadow-lg shadow-purple-500/50 hover:shadow-xl transition-all"
                            >
                                เข้าสู่ระบบ
                            </Button>
                        </form>

                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-200" />
                            </div>
                            <div className="relative flex justify-center text-xs">
                                <span className="px-3 bg-white text-gray-500 font-medium">หรือเข้าสู่ระบบด้วย (จะสร้างบัญชีอัตโนมัติถ้ายังไม่มี)</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4">
                            {/* Google Login - Custom Button using render prop */}
                            <GoogleLogin
                                onSuccess={async (credentialResponse) => {
                                    try {
                                        const res = await axiosInstance.post('/auth/google', {
                                            credential: credentialResponse.credential
                                        });
                                        if (res.data.success) {
                                            loginDirectly(res.data.user, res.data.token);

                                            Swal.fire({
                                                icon: 'success',
                                                title: 'เข้าสู่ระบบสำเร็จ',
                                                text: 'ยินดีต้อนรับเข้าสู่ระบบ',
                                                timer: 1500,
                                                showConfirmButton: false
                                            });

                                            if (res.data.user.role === 'admin') navigate('/admin/dashboard');
                                            else if (res.data.user.role === 'advisor') navigate('/advisor-dashboard');
                                            else navigate('/');
                                        }
                                    } catch (err) {
                                        console.error('Google Login Error:', err);
                                        const errorMsg = err.response?.data?.message || 'การเข้าสู่ระบบด้วย Google ล้มเหลว';
                                        setError(errorMsg);
                                        Swal.fire({
                                            icon: 'error',
                                            title: 'เข้าสู่ระบบไม่สำเร็จ',
                                            text: errorMsg
                                        });
                                    }
                                }}
                                onError={() => {
                                    console.error('Google Login Failed');
                                    setError('Google Login Failed');
                                }}
                                type="standard"
                                theme="outline"
                                size="large"
                                width="100%"
                                shape="circle"
                            />

                            {/* LINE Login Button */}
                            <button
                                type="button"
                                onClick={() => handleSocialLogin('line')}
                                disabled={isLoading}
                                className="flex items-center justify-center gap-3 w-full h-[50px] bg-[#06C755] hover:bg-[#05b64d] text-white rounded-full shadow-lg transition-all disabled:opacity-50 active:scale-[0.98] border border-transparent"
                            >
                                <img src={lineLogo} alt="LINE" className="w-8 h-8 object-contain" />
                                <span className="text-lg font-bold tracking-wide">LINE Login</span>
                            </button>
                        </div>

                        <div className="mt-6 pt-6 border-t border-gray-200 text-center">
                            <p className="text-sm text-gray-600">
                                ยังไม่มีบัญชี?{' '}
                                <Link to="/register" className="font-semibold text-purple-600 hover:text-purple-700 hover:underline">
                                    สมัครสมาชิกฟรี
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
};
