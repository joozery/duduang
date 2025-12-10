import React, { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { getCategoryIcon } from '../../utils/categoryIcons';
import { Plus, Edit, Trash2 } from 'lucide-react';

export const AdminCategoriesPage = () => {
    const [categories, setCategories] = useState([
        { id: 1, nameTh: 'ไพ่ยิปซี', nameEn: 'Tarot', icon: 'Sparkles', advisorCount: 15 },
        { id: 2, nameTh: 'โหราศาสตร์', nameEn: 'Astrology', icon: 'Star', advisorCount: 20 },
        { id: 3, nameTh: 'เลขศาสตร์', nameEn: 'Numerology', icon: 'Hash', advisorCount: 10 },
        { id: 4, nameTh: 'ดูลายมือ', nameEn: 'Palm Reading', icon: 'Hand', advisorCount: 8 },
        { id: 5, nameTh: 'แก้วโบกเต้า', nameEn: 'Crystal Ball', icon: 'Circle', advisorCount: 12 },
    ]);
    const [isAdding, setIsAdding] = useState(false);

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-extrabold">จัดการหมวดหมู่</h1>
                            <p className="text-gray-600">เพิ่ม แก้ไข หรือลบหมวดหมู่การดูดวง</p>
                        </div>
                        <Button onClick={() => setIsAdding(true)}>
                            <Plus className="w-5 h-5" />
                            เพิ่มหมวดหมู่
                        </Button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8 max-w-5xl">
                {isAdding && (
                    <Card variant="elevated" padding="lg" className="mb-6">
                        <h3 className="text-xl font-bold mb-4">เพิ่มหมวดหมู่ใหม่</h3>
                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                            <Input label="ชื่อภาษาไทย" placeholder="เช่น ไพ่ยิปซี" required />
                            <Input label="ชื่อภาษาอังกฤษ" placeholder="เช่น Tarot" required />
                            <Input label="ไอคอน (Emoji)" placeholder="🃏" required />
                        </div>
                        <div className="flex gap-3">
                            <Button>บันทึก</Button>
                            <Button variant="outline" onClick={() => setIsAdding(false)}>ยกเลิก</Button>
                        </div>
                    </Card>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                    {categories.map(category => (
                        <Card key={category.id} variant="elevated" padding="lg" hoverable>
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-400 rounded-2xl flex items-center justify-center text-white shadow-lg">
                                        {getCategoryIcon(category.icon, 'w-8 h-8')}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">{category.nameTh}</h3>
                                        <p className="text-gray-600">{category.nameEn}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="ghost">
                                        <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button size="sm" variant="ghost">
                                        <Trash2 className="w-4 h-4 text-red-500" />
                                    </Button>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600">
                                มีหมอดู {category.advisorCount} คน
                            </p>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
};
