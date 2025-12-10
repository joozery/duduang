import React, { useState, useEffect } from 'react';
import { Cookie, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from './Button';

export const CookieConsent = () => {
    const [showBanner, setShowBanner] = useState(false);

    useEffect(() => {
        // Check if user has already accepted cookies
        const hasAccepted = localStorage.getItem('cookieConsent');
        if (!hasAccepted) {
            // Show banner after a short delay for better UX
            const timer = setTimeout(() => {
                setShowBanner(true);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const acceptCookies = () => {
        localStorage.setItem('cookieConsent', 'true');
        setShowBanner(false);
    };

    const rejectCookies = () => {
        localStorage.setItem('cookieConsent', 'false');
        setShowBanner(false);
    };

    if (!showBanner) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 animate-slide-up">
            <div className="container mx-auto max-w-6xl">
                <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 md:p-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                        {/* Icon */}
                        <div className="flex-shrink-0">
                            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                                <Cookie className="w-6 h-6 text-primary-600" />
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1">
                            <h3 className="font-bold text-lg text-gray-900 mb-1">
                                เราใช้คุกกี้
                            </h3>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                เราใช้คุกกี้เพื่อปรับปรุงประสบการณ์การใช้งานของคุณ และวิเคราะห์การใช้งานเว็บไซต์
                                คุณสามารถอ่านเพิ่มเติมได้ที่{' '}
                                <Link to="/privacy" className="text-primary-600 hover:text-primary-700 underline font-medium">
                                    นโยบายความเป็นส่วนตัว
                                </Link>
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <Button
                                variant="ghost"
                                onClick={rejectCookies}
                                className="flex-1 md:flex-initial"
                            >
                                ปฏิเสธ
                            </Button>
                            <Button
                                onClick={acceptCookies}
                                className="flex-1 md:flex-initial"
                            >
                                ยอมรับ
                            </Button>
                        </div>

                        {/* Close button (optional) */}
                        <button
                            onClick={rejectCookies}
                            className="absolute top-4 right-4 md:relative md:top-0 md:right-0 p-1 hover:bg-gray-100 rounded-lg transition"
                            aria-label="ปิด"
                        >
                            <X className="w-5 h-5 text-gray-400" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
