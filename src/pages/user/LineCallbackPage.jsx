import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export const LineCallbackPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { handleLineCallback } = useAuth();
    const [status, setStatus] = useState('processing'); // processing, success, error
    const [error, setError] = useState('');
    const [processed, setProcessed] = useState(false); // Prevent multiple calls

    useEffect(() => {
        // Prevent multiple processing
        if (processed) return;

        const processCallback = async () => {
            const code = searchParams.get('code');
            const error = searchParams.get('error');
            const errorDescription = searchParams.get('error_description');

            if (error) {
                setProcessed(true);
                setStatus('error');
                setError(errorDescription || error);
                return;
            }

            if (!code) {
                setProcessed(true);
                setStatus('error');
                setError('ไม่ได้รับ authorization code จาก LINE');
                return;
            }

            try {
                setProcessed(true); // Mark as processed before API call
                const result = await handleLineCallback(code);
                
                if (result?.user?.role === 'admin') {
                    navigate('/admin/dashboard');
                } else if (result?.user?.role === 'advisor') {
                    navigate('/advisor-dashboard');
                } else {
                    navigate('/');
                }
                setStatus('success');
            } catch (err) {
                setStatus('error');
                setError(err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
            }
        };

        processCallback();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Only run once on mount

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-purple-50">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                {status === 'processing' && (
                    <>
                        <Loader2 className="w-16 h-16 text-purple-600 animate-spin mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-gray-900 mb-2">กำลังเข้าสู่ระบบ...</h2>
                        <p className="text-gray-600">กรุณารอสักครู่</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-gray-900 mb-2">เข้าสู่ระบบสำเร็จ!</h2>
                        <p className="text-gray-600">กำลังนำคุณไปยังหน้าหลัก...</p>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-gray-900 mb-2">เข้าสู่ระบบไม่สำเร็จ</h2>
                        <p className="text-gray-600 mb-4">{error}</p>
                        <button
                            onClick={() => navigate('/login')}
                            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                        >
                            กลับไปหน้า Login
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

