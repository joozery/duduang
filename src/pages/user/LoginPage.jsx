import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { LogIn, Mail, Lock, Chrome } from 'lucide-react';
import coverImage from '../../assets/coverlog.jpg';

export const LoginPage = () => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const { login, socialLogin } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await login({ identifier, password, rememberMe });
            navigate('/');
        } catch (err) {
            setError('เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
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
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        required
                                        disabled={isLoading}
                                        className="w-full pl-10 pr-4 py-3 text-sm bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100 outline-none transition-all disabled:opacity-50"
                                    />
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
                                <span className="px-3 bg-white text-gray-500 font-medium">หรือเข้าสู่ระบบด้วย</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => handleSocialLogin('google')}
                                disabled={isLoading}
                                className="flex flex-col items-center justify-center gap-2 py-3 px-4 bg-white border-2 border-gray-200 rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all disabled:opacity-50 group"
                            >
                                <Chrome className="w-6 h-6 text-gray-600 group-hover:text-gray-900" />
                                <span className="text-xs font-medium text-gray-700">Google</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => handleSocialLogin('line')}
                                disabled={isLoading}
                                className="flex flex-col items-center justify-center gap-2 py-3 px-4 bg-white border-2 border-green-500 rounded-xl hover:bg-green-50 transition-all disabled:opacity-50 group"
                            >
                                <svg className="w-6 h-6 text-green-600" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                                </svg>
                                <span className="text-xs font-medium text-green-700">LINE</span>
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
        </div>
    );
};
