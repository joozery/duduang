import React, { useState, useEffect } from 'react';
import axiosApi from '../../services/axios';
import { X, Building, CheckCircle, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';

export const WithdrawalModal = ({ isOpen, onClose, userCredits, onSuccess }) => {
    const [amount, setAmount] = useState('');
    const [bankDetails, setBankDetails] = useState({
        bankName: '',
        accountNumber: '',
        accountName: ''
    });
    const [revenueShare, setRevenueShare] = useState(0);
    const [creditsPerBaht, setCreditsPerBaht] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen) {
            fetchAdvisorProfile();
        }
    }, [isOpen]);

    const fetchAdvisorProfile = async () => {
        try {
            // Profile
            const res = await axiosApi.get('/advisors/me');
            if (res.data.success) {
                if (res.data.data.bankDetails) {
                    setBankDetails(res.data.data.bankDetails);
                }
                setRevenueShare(res.data.data.revenueShare || 60);
            }

            // Settings
            const settingsRes = await axiosApi.get('/credit-settings');
            if (settingsRes.data.success) {
                setCreditsPerBaht(settingsRes.data.data.creditsPerBaht || 1);
            }
        } catch (err) {
            console.error('Error fetching data:', err);
        }
    };



    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        const withdrawAmount = Number(amount);
        if (withdrawAmount <= 0) {
            setError('จำนวนเงินต้องมากกว่า 0');
            return;
        }
        if (withdrawAmount > userCredits) {
            setError('ยอดเงินคงเหลือไม่เพียงพอ');
            return;
        }
        if (!bankDetails.bankName || !bankDetails.accountNumber || !bankDetails.accountName) {
            setError('กรุณากรอกข้อมูลบัญชีธนาคารให้ครบถ้วน');
            return;
        }

        const confirm = await Swal.fire({
            title: 'ยืนยันการแจ้งถอนเงิน?',
            text: 'หมายเหตุ: เลขบัญชีชื่อต้องตรงกับข้อมูลยืนยีนตัวตนเท่านั้น',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#10B981',
            cancelButtonColor: '#374151',
            confirmButtonText: 'ยืนยันการถอน',
            cancelButtonText: 'ยกเลิก'
        });

        if (!confirm.isConfirmed) return;

        setLoading(true);
        try {
            const res = await axiosApi.post('/withdrawals', {
                amount: withdrawAmount,
                bankDetails
            });

            if (res.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'ส่งคำขอเรียบร้อย',
                    text: 'คำขอถอนเงินของคุณถูกส่งแล้ว กรุณารอการตรวจสอบจากแอดมิน',
                    showConfirmButton: false,
                    timer: 2000
                });
                onSuccess();
                onClose();
                setAmount('');
            }
        } catch (err) {
            console.error('Error requesting withdrawal:', err);
            setError(err.response?.data?.message || 'เกิดข้อผิดพลาดในการส่งคำขอ');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl relative animate-fade-in-up">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <X className="w-6 h-6" />
                </button>

                <div className="p-6">
                    <div className="text-center mb-6">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Building className="w-6 h-6 text-green-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">ถอนเงินรายได้</h2>
                        <p className="text-sm text-gray-500">
                            ยอดเครดิตสะสมปัจจุบัน : <span className="font-bold text-green-600">{userCredits.toLocaleString()}</span> เครดิต
                        </p>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">จำนวนเครดิตที่ต้องการถอน</label>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                                placeholder="0.00"
                                min="1"
                                max={userCredits}
                                required
                            />
                            {amount > 0 && revenueShare > 0 && (
                                <p className="text-sm text-green-600 mt-2 flex flex-col gap-1 animate-fade-in-up">
                                    <span className="flex items-center gap-1">
                                        <CheckCircle className="w-4 h-4" />
                                        หลังจากหักค่าธรรมเนียมแล้วคุณจะได้รับเงิน:
                                    </span>
                                    <b className="text-lg ml-5 font-black">{Math.floor((amount / creditsPerBaht) * (revenueShare / 100)).toLocaleString()} บาท</b>
                                    <span className="text-[10px] text-gray-500 ml-5 font-normal">
                                        (อัตรา {creditsPerBaht} เครดิต = 1 ฿, ส่วนแบ่งรายได้ = {revenueShare}%)
                                    </span>
                                </p>
                            )}
                        </div>

                        <div className="space-y-3 pt-2">
                            <h3 className="text-sm font-bold text-gray-900 border-b pb-2">ข้อมูลบัญชีธนาคาร</h3>

                            <div>
                                <label className="block text-xs text-gray-500 mb-1">ชื่อธนาคาร</label>
                                <input
                                    type="text"
                                    value={bankDetails.bankName}
                                    onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none"
                                    placeholder="เช่น กสิกรไทย, ไทยพาณิชย์"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs text-gray-500 mb-1">เลขที่บัญชี</label>
                                <input
                                    type="text"
                                    value={bankDetails.accountNumber}
                                    onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none"
                                    placeholder="XXX-X-XXXXX-X"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs text-gray-500 mb-1">ชื่อบัญชี</label>
                                <input
                                    type="text"
                                    value={bankDetails.accountName}
                                    onChange={(e) => setBankDetails({ ...bankDetails, accountName: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none"
                                    placeholder="ชื่อ-นามสกุล (ตรงกับบัตรประชาชน)"
                                    required
                                />
                            </div>
                        </div>

                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                            <p className="text-[11px] text-amber-800 leading-relaxed">
                                <b>ข้อสำคัญ:</b> เลขที่บัญชีและชื่อบัญชีธนาคาร <b>ต้องตรงกับข้อมูลที่ท่านใช้ยืนยันตัวตนเท่านั้น</b> มิฉะนั้นคำขอถอนเงินจะถูกปฏิเสธ
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-all ${loading
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 hover:shadow-xl transform hover:-translate-y-0.5'
                                }`}
                        >
                            {loading ? 'กำลังดำเนินการ...' : 'แจ้งถอนเงิน'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};
