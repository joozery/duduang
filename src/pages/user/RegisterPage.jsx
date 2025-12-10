import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../contexts/AuthContext';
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

    const { register, socialLogin } = useAuth();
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
            setGeneralError('การสมัครสมาชิกล้มเหลว กรุณาลองใหม่อีกครั้ง');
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
        <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-white to-purple-100">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(159,122,234,0.1),transparent_50%),radial-gradient(circle_at_70%_50%,rgba(183,148,244,0.1),transparent_50%)] pointer-events-none" />

            <div className="w-full max-w-2xl relative z-10">
                <Card variant="elevated" padding="lg" className="bg-white">
                    <div className="text-center mb-8">
                        <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-400 rounded-3xl text-white shadow-lg shadow-purple-300">
                            <UserPlus className="w-10 h-10" />
                        </div>
                        <h1 className="text-3xl font-extrabold mb-2">สมัครสมาชิก</h1>
                        <p className="text-lg text-gray-600">เริ่มต้นเส้นทางใหม่ของคุณ</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {generalError && (
                            <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                                {generalError}
                            </div>
                        )}

                        <Input
                            label="ชื่อ - นามสกุล"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="เช่น สมชาย ใจดี"
                            leftIcon={<User className="w-5 h-5" />}
                            error={errors.name}
                            required
                            disabled={isLoading}
                        />

                        <div className="grid md:grid-cols-2 gap-5">
                            <Input
                                label="อีเมล"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="example@email.com"
                                leftIcon={<Mail className="w-5 h-5" />}
                                error={errors.email}
                                required
                                disabled={isLoading}
                            />

                            <Input
                                label="เบอร์โทรศัพท์"
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="0812345678"
                                leftIcon={<Phone className="w-5 h-5" />}
                                error={errors.phone}
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <Input
                            label="รหัสผ่าน"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            leftIcon={<Lock className="w-5 h-5" />}
                            rightIcon={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="focus:outline-none"
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-5 h-5" />
                                    ) : (
                                        <Eye className="w-5 h-5" />
                                    )}
                                </button>
                            }
                            error={errors.password}
                            helperText="อย่างน้อย 8 ตัวอักษร มีตัวพิมพ์ใหญ่ พิมพ์เล็ก และตัวเลข"
                            required
                            disabled={isLoading}
                        />

                        <Input
                            label="ยืนยันรหัสผ่าน"
                            name="confirmPassword"
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="••••••••"
                            leftIcon={<Lock className="w-5 h-5" />}
                            rightIcon={
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="focus:outline-none"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="w-5 h-5" />
                                    ) : (
                                        <Eye className="w-5 h-5" />
                                    )}
                                </button>
                            }
                            error={errors.confirmPassword}
                            required
                            disabled={isLoading}
                        />

                        <Button type="submit" fullWidth size="lg" isLoading={isLoading}>
                            สมัครสมาชิก
                        </Button>
                    </form>

                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-white text-gray-500">หรือลงทะเบียนด้วย</span>
                        </div>
                    </div>

                    <div>
                        <Button
                            variant="outline"
                            fullWidth
                            size="lg"
                            onClick={() => handleSocialRegister('google')}
                            disabled={isLoading}
                        >
                            <Chrome className="w-5 h-5" />
                            ลงทะเบียนด้วย Google
                        </Button>
                    </div>

                    <div className="mt-8 pt-8 border-t border-gray-200 text-center">
                        <p className="text-gray-600">
                            มีบัญชีอยู่แล้ว?{' '}
                            <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700 hover:underline">
                                เข้าสู่ระบบ
                            </Link>
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
};
