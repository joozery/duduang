import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Avatar } from '../../components/ui/Avatar';
import { useAuth } from '../../contexts/AuthContext';
import { User, Mail, Phone, Camera, Save } from 'lucide-react';

export const ProfilePage = () => {
    const { user, updateProfile } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
    });
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await updateProfile(formData);
            setIsEditing(false);
            alert('บันทึกข้อมูลสำเร็จ');
        } catch (error) {
            alert('เกิดข้อผิดพลาด');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <h1 className="text-3xl font-extrabold">โปรไฟล์ของฉัน</h1>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8 max-w-3xl">
                <Card variant="elevated" padding="lg">
                    <div className="flex flex-col items-center mb-8">
                        <div className="relative">
                            <Avatar
                                src={user?.avatar}
                                fallback={user?.name}
                                className="w-32 h-32"
                            />
                            <button className="absolute bottom-0 right-0 w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center text-white hover:bg-primary-600 transition">
                                <Camera className="w-5 h-5" />
                            </button>
                        </div>
                        <h2 className="text-2xl font-bold mt-4">{user?.name}</h2>
                        <p className="text-gray-600">{user?.email}</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            label="ชื่อ - นามสกุล"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            leftIcon={<User className="w-5 h-5" />}
                            disabled={!isEditing}
                            required
                        />

                        <Input
                            label="อีเมล"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            leftIcon={<Mail className="w-5 h-5" />}
                            disabled={!isEditing}
                            required
                        />

                        <Input
                            label="เบอร์โทรศัพท์"
                            name="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={handleChange}
                            leftIcon={<Phone className="w-5 h-5" />}
                            disabled={!isEditing}
                            required
                        />

                        <div className="flex gap-4">
                            {!isEditing ? (
                                <Button
                                    type="button"
                                    fullWidth
                                    onClick={() => setIsEditing(true)}
                                >
                                    แก้ไขข้อมูล
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        type="submit"
                                        fullWidth
                                        isLoading={isSaving}
                                    >
                                        <Save className="w-5 h-5" />
                                        บันทึก
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        fullWidth
                                        onClick={() => {
                                            setIsEditing(false);
                                            setFormData({
                                                name: user?.name || '',
                                                email: user?.email || '',
                                                phone: user?.phone || '',
                                            });
                                        }}
                                    >
                                        ยกเลิก
                                    </Button>
                                </>
                            )}
                        </div>
                    </form>
                </Card>

                <div className="grid md:grid-cols-3 gap-4 mt-8">
                    <Card variant="glass" padding="md" className="text-center">
                        <p className="text-3xl font-extrabold text-primary-600">{user?.credits || 0}</p>
                        <p className="text-sm text-gray-600">เครดิต (บาท)</p>
                    </Card>
                    <Card variant="glass" padding="md" className="text-center cursor-pointer hover:shadow-lg transition" onClick={() => navigate('/my-bookings')}>
                        <p className="text-3xl font-extrabold text-primary-600">0</p>
                        <p className="text-sm text-gray-600">การจองของฉัน</p>
                    </Card>
                    <Card variant="glass" padding="md" className="text-center cursor-pointer hover:shadow-lg transition" onClick={() => navigate('/my-reviews')}>
                        <p className="text-3xl font-extrabold text-primary-600">0</p>
                        <p className="text-sm text-gray-600">รีวิวของฉัน</p>
                    </Card>
                </div>
            </div>
        </div>
    );
};
