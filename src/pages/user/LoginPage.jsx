import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { LogIn, Mail, Lock, Chrome } from 'lucide-react';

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
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-white to-purple-100 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(159,122,234,0.1),transparent_50%),radial-gradient(circle_at_70%_50%,rgba(183,148,244,0.1),transparent_50%)] pointer-events-none" />

            <div className="w-full max-width-lg relative z-10 animate-fade-in">
                <Card variant="elevated" padding="lg" className="bg-white max-w-md mx-auto">
                    <div className="text-center mb-8">
                        <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-400 rounded-3xl text-white shadow-lg shadow-purple-300">
                            <LogIn className="w-10 h-10" />
                        </div>
                        <h1 className="text-3xl font-extrabold mb-2">เข้าสู่ระบบ</h1>
                        <p className="text-lg text-gray-600">ยินดีต้อนรับกลับมา</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                                {error}
                            </div>
                        )}

                        <div>
                            <label htmlFor="identifier" className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-800">
                                <Mail className="w-4 h-4" />
                                อีเมลหรือเบอร์โทรศัพท์
                            </label>
                            <input
                                id="identifier"
                                type="text"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                placeholder="example@email.com หรือ 0812345678"
                                required
                                disabled={isLoading}
                                className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all disabled:opacity-50"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-800">
                                <Lock className="w-4 h-4" />
                                รหัสผ่าน
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                disabled={isLoading}
                                className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none transition-all disabled:opacity-50"
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    disabled={isLoading}
                                    className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-2 focus:ring-primary-500"
                                />
                                จดจำฉันไว้
                            </label>
                            <Link to="/forgot-password" className="text-sm font-semibold text-primary-600 hover:text-primary-700 hover:underline">
                                ลืมรหัสผ่าน?
                            </Link>
                        </div>

                        <Button type="submit" fullWidth isLoading={isLoading} size="lg">
                            เข้าสู่ระบบ
                        </Button>
                    </form>

                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-white text-gray-500">หรือ</span>
                        </div>
                    </div>

                    <div>
                        <Button
                            variant="outline"
                            fullWidth
                            size="lg"
                            onClick={() => handleSocialLogin('google')}
                            disabled={isLoading}
                        >
                            <Chrome className="w-5 h-5" />
                            เข้าสู่ระบบด้วย Google
                        </Button>
                    </div>

                    <div className="mt-8 pt-8 border-t border-gray-200 text-center">
                        <p className="text-gray-600">
                            ยังไม่มีบัญชี?{' '}
                            <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-700 hover:underline">
                                สมัครสมาชิก
                            </Link>
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
};
