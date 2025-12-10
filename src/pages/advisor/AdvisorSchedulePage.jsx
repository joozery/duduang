import React, { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Clock, Plus, Trash2 } from 'lucide-react';

export const AdvisorSchedulePage = () => {
    const { user } = useAuth();
    const [schedule, setSchedule] = useState({
        monday: ['09:00-12:00', '14:00-18:00'],
        tuesday: ['09:00-12:00', '14:00-18:00'],
        wednesday: ['09:00-12:00'],
        thursday: [],
        friday: ['09:00-12:00', '14:00-18:00'],
        saturday: ['10:00-16:00'],
        sunday: [],
    });

    const days = [
        { key: 'monday', label: 'จันทร์' },
        { key: 'tuesday', label: 'อังคาร' },
        { key: 'wednesday', label: 'พุธ' },
        { key: 'thursday', label: 'พฤหัสบดี' },
        { key: 'friday', label: 'ศุกร์' },
        { key: 'saturday', label: 'เสาร์' },
        { key: 'sunday', label: 'อาทิตย์' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-purple-50">
            <div className="bg-white border-b border-gray-200">
                <div className="container mx-auto px-6 py-6">
                    <h1 className="text-3xl font-extrabold">จัดการตารางเวลา</h1>
                    <p className="text-gray-600">ตั้งค่าเวลาที่สะดวกให้บริการ</p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8 max-w-4xl">
                {/* Pricing */}
                <Card variant="elevated" padding="lg" className="mb-8">
                    <h3 className="text-xl font-bold mb-4">ตั้งค่าราคา</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold mb-2">ราคาต่อชั่วโมง</label>
                            <input
                                type="number"
                                defaultValue="500"
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-2">ราคาขั้นต่ำต่อครั้ง</label>
                            <input
                                type="number"
                                defaultValue="250"
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-4 focus:ring-primary-100 outline-none"
                            />
                        </div>
                    </div>
                </Card>

                {/* Schedule */}
                <Card variant="elevated" padding="lg">
                    <h3 className="text-xl font-bold mb-6">ตารางเวลาทำงาน</h3>
                    <div className="space-y-4">
                        {days.map(day => (
                            <div key={day.key} className="border-b border-gray-200 pb-4 last:border-0">
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="font-semibold text-lg">{day.label}</h4>
                                    <Button size="sm" variant="outline">
                                        <Plus className="w-4 h-4" />
                                        เพิ่มช่วงเวลา
                                    </Button>
                                </div>

                                {schedule[day.key].length === 0 ? (
                                    <p className="text-gray-500 text-sm">ไม่เปิดให้บริการ</p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {schedule[day.key].map((time, index) => (
                                            <Badge key={index} variant="primary" className="px-3 py-2 flex items-center gap-2">
                                                <Clock className="w-3 h-3" />
                                                {time}
                                                <button className="hover:text-red-500">
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <Button fullWidth>
                            <Calendar className="w-5 h-5" />
                            บันทึกตารางเวลา
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};
