import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Settings, Save, Calculator, History, Loader2, CheckCircle, XCircle, Plus, Trash2, DollarSign } from 'lucide-react';
import axiosInstance from '../../services/axios';
import Swal from 'sweetalert2';

export const AdminCreditSettingsPage = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState(null);
    const [previewAmount, setPreviewAmount] = useState('500');
    const [previewResult, setPreviewResult] = useState(null);
    const [calculating, setCalculating] = useState(false);

    // Form state
    const [creditsPerBaht, setCreditsPerBaht] = useState(2);
    const [minPurchaseAmount, setMinPurchaseAmount] = useState(100);
    const [maxPurchaseAmount, setMaxPurchaseAmount] = useState(10000);
    const [bonusRates, setBonusRates] = useState([
        { minAmount: 500, bonusPercent: 10 },
        { minAmount: 1000, bonusPercent: 20 },
        { minAmount: 2000, bonusPercent: 30 }
    ]);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get('/credit-settings');
            if (response.data.success) {
                const data = response.data.data;
                setSettings(data);
                setCreditsPerBaht(data.creditsPerBaht || 2);
                setMinPurchaseAmount(data.minPurchaseAmount || 100);
                setMaxPurchaseAmount(data.maxPurchaseAmount || 10000);
                setBonusRates(data.bonusRates || []);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || 'ไม่สามารถโหลดข้อมูลการตั้งค่าได้',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCalculatePreview = async () => {
        if (!previewAmount || parseFloat(previewAmount) <= 0) {
            Swal.fire({
                icon: 'warning',
                title: 'กรุณาระบุจำนวนเงิน',
                text: 'จำนวนเงินต้องมากกว่า 0',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        try {
            setCalculating(true);
            const response = await axiosInstance.get(`/credit-settings/calculate?bahtAmount=${previewAmount}`);
            if (response.data.success) {
                setPreviewResult(response.data.data);
            }
        } catch (error) {
            console.error('Error calculating preview:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || 'ไม่สามารถคำนวณได้',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setCalculating(false);
        }
    };

    const handleAddBonusRate = () => {
        setBonusRates([...bonusRates, { minAmount: 0, bonusPercent: 0 }]);
    };

    const handleRemoveBonusRate = (index) => {
        setBonusRates(bonusRates.filter((_, i) => i !== index));
    };

    const handleUpdateBonusRate = (index, field, value) => {
        const updated = [...bonusRates];
        updated[index][field] = parseFloat(value) || 0;
        setBonusRates(updated);
    };

    const handleSave = async () => {
        // Validate
        if (creditsPerBaht <= 0 || creditsPerBaht > 100) {
            Swal.fire({
                icon: 'warning',
                title: 'ข้อมูลไม่ถูกต้อง',
                text: 'อัตราเครดิตต่อบาทต้องอยู่ระหว่าง 0.1 - 100',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        if (minPurchaseAmount <= 0) {
            Swal.fire({
                icon: 'warning',
                title: 'ข้อมูลไม่ถูกต้อง',
                text: 'จำนวนเงินขั้นต่ำต้องมากกว่า 0',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        if (maxPurchaseAmount <= minPurchaseAmount) {
            Swal.fire({
                icon: 'warning',
                title: 'ข้อมูลไม่ถูกต้อง',
                text: 'จำนวนเงินสูงสุดต้องมากกว่าจำนวนเงินขั้นต่ำ',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        // Validate bonus rates
        for (let i = 0; i < bonusRates.length; i++) {
            if (bonusRates[i].minAmount <= 0) {
                Swal.fire({
                    icon: 'warning',
                    title: 'ข้อมูลไม่ถูกต้อง',
                    text: `จำนวนเงินขั้นต่ำของโบนัสที่ ${i + 1} ต้องมากกว่า 0`,
                    confirmButtonColor: '#9333ea'
                });
                return;
            }
            if (bonusRates[i].bonusPercent < 0 || bonusRates[i].bonusPercent > 100) {
                Swal.fire({
                    icon: 'warning',
                    title: 'ข้อมูลไม่ถูกต้อง',
                    text: `เปอร์เซ็นต์โบนัสที่ ${i + 1} ต้องอยู่ระหว่าง 0 - 100`,
                    confirmButtonColor: '#9333ea'
                });
                return;
            }
        }

        try {
            setSaving(true);
            const response = await axiosInstance.put('/credit-settings', {
                creditsPerBaht,
                minPurchaseAmount,
                maxPurchaseAmount,
                bonusRates: bonusRates.filter(rate => rate.minAmount > 0 && rate.bonusPercent > 0)
            });

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'บันทึกสำเร็จ!',
                    text: 'การตั้งค่าเครดิตถูกอัพเดทแล้ว',
                    confirmButtonColor: '#9333ea',
                    timer: 2000
                });
                fetchSettings();
            }
        } catch (error) {
            console.error('Error saving settings:', error);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || 'ไม่สามารถบันทึกการตั้งค่าได้',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center min-h-[calc(100vh-200px)]">
                    <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">ตั้งค่าเครดิต</h1>
                    <p className="text-gray-600">จัดการอัตราแลกเปลี่ยนเครดิตและโบนัส</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Main Settings */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Credit Rate Settings */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white">
                                <Settings className="w-5 h-5" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">อัตราแลกเปลี่ยนเครดิต</h2>
                        </div>

                        <div className="space-y-4">
                            {/* Credits Per Baht */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    อัตราเครดิตต่อบาท
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={creditsPerBaht}
                                        onChange={(e) => setCreditsPerBaht(parseFloat(e.target.value) || 0)}
                                        min="0.1"
                                        max="100"
                                        step="0.1"
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                                        placeholder="2"
                                    />
                                </div>
                                <p className="mt-1 text-xs text-gray-500">
                                    ตัวอย่าง: {creditsPerBaht} เครดิต = 1 บาท ({(creditsPerBaht * 1000).toLocaleString()} เครดิต = 1,000 บาท)
                                </p>
                            </div>

                            {/* Min/Max Purchase Amount */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        จำนวนเงินขั้นต่ำ (บาท)
                                    </label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="number"
                                            value={minPurchaseAmount}
                                            onChange={(e) => setMinPurchaseAmount(parseFloat(e.target.value) || 0)}
                                            min="1"
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        จำนวนเงินสูงสุด (บาท)
                                    </label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="number"
                                            value={maxPurchaseAmount}
                                            onChange={(e) => setMaxPurchaseAmount(parseFloat(e.target.value) || 0)}
                                            min="1"
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bonus Rates */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center text-white">
                                    <Calculator className="w-5 h-5" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">อัตราโบนัส</h2>
                            </div>
                            <button
                                onClick={handleAddBonusRate}
                                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-semibold"
                            >
                                <Plus className="w-4 h-4" />
                                เพิ่มโบนัส
                            </button>
                        </div>

                        <div className="space-y-3">
                            {bonusRates.length === 0 ? (
                                <p className="text-gray-500 text-center py-4">ยังไม่มีอัตราโบนัส</p>
                            ) : (
                                bonusRates.map((rate, index) => (
                                    <div key={index} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                                        <div className="flex-1 grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-600 mb-1">
                                                    จำนวนเงินขั้นต่ำ (บาท)
                                                </label>
                                                <input
                                                    type="number"
                                                    value={rate.minAmount}
                                                    onChange={(e) => handleUpdateBonusRate(index, 'minAmount', e.target.value)}
                                                    min="0"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-600 mb-1">
                                                    เปอร์เซ็นต์โบนัส (%)
                                                </label>
                                                <input
                                                    type="number"
                                                    value={rate.bonusPercent}
                                                    onChange={(e) => handleUpdateBonusRate(index, 'bonusPercent', e.target.value)}
                                                    min="0"
                                                    max="100"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm"
                                                />
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveBonusRate(index)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/30 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    กำลังบันทึก...
                                </>
                            ) : (
                                <>
                                    <Save className="w-5 h-5" />
                                    บันทึกการตั้งค่า
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Preview Sidebar */}
                <div className="space-y-6">
                    {/* Calculator Preview */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <Calculator className="w-5 h-5 text-purple-600" />
                            <h3 className="text-lg font-bold text-gray-900">คำนวณตัวอย่าง</h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    จำนวนเงิน (บาท)
                                </label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="number"
                                        value={previewAmount}
                                        onChange={(e) => setPreviewAmount(e.target.value)}
                                        min="1"
                                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                                        placeholder="500"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleCalculatePreview}
                                disabled={calculating || !previewAmount}
                                className="w-full px-4 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {calculating ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        กำลังคำนวณ...
                                    </>
                                ) : (
                                    <>
                                        <Calculator className="w-4 h-4" />
                                        คำนวณ
                                    </>
                                )}
                            </button>

                            {previewResult && (
                                <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4 space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600">จำนวนเงิน:</span>
                                        <span className="font-bold text-gray-900">{parseFloat(previewAmount).toLocaleString()} บาท</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600">เครดิตพื้นฐาน:</span>
                                        <span className="font-bold text-gray-900">{previewResult.baseCredits.toLocaleString()} เครดิต</span>
                                    </div>
                                    {previewResult.bonusCredits > 0 && (
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-green-600">โบนัส:</span>
                                            <span className="font-bold text-green-600">+{previewResult.bonusCredits.toLocaleString()} เครดิต</span>
                                        </div>
                                    )}
                                    <div className="pt-2 border-t border-purple-200 flex justify-between items-center">
                                        <span className="text-sm font-semibold text-gray-700">รวมทั้งหมด:</span>
                                        <span className="text-lg font-bold text-purple-600">{previewResult.totalCredits.toLocaleString()} เครดิต</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Current Settings Info */}
                    {settings && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <History className="w-5 h-5 text-gray-600" />
                                <h3 className="text-lg font-bold text-gray-900">การตั้งค่าปัจจุบัน</h3>
                            </div>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">อัตราเครดิต:</span>
                                    <span className="font-semibold text-gray-900">{settings.creditsPerBaht} เครดิต/บาท</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">ขั้นต่ำ:</span>
                                    <span className="font-semibold text-gray-900">{settings.minPurchaseAmount.toLocaleString()} บาท</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">สูงสุด:</span>
                                    <span className="font-semibold text-gray-900">{settings.maxPurchaseAmount.toLocaleString()} บาท</span>
                                </div>
                                {settings.bonusRates && settings.bonusRates.length > 0 && (
                                    <div className="pt-2 border-t border-gray-200">
                                        <p className="text-gray-600 mb-2">อัตราโบนัส:</p>
                                        {settings.bonusRates.map((rate, index) => (
                                            <div key={index} className="text-xs text-gray-500 mb-1">
                                                {rate.minAmount.toLocaleString()} บาท → +{rate.bonusPercent}%
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
};

