import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft, Calendar } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const AdvisorPolicyPage = () => {
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPolicy();
    }, []);

    const fetchPolicy = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com/api'}/site-settings/advisor_policy`);
            const data = await response.json();

            if (data.success) {
                setContent(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch advisor policy:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-gradient-to-br from-[#1a1a1a] to-[#2d2d2d] text-white py-12">
                <div className="container mx-auto px-4">
                    <Link to="/advisor-dashboard" className="inline-flex items-center gap-2 text-white/90 hover:text-white mb-6 transition">
                        <ArrowLeft className="w-5 h-5" />
                        กลับหน้าแดชบอร์ด
                    </Link>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                            <FileText className="w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold mb-2">
                                {content?.title || 'นโยบายการใช้งานและส่วนแบ่งรายได้'}
                            </h1>
                            {content?.updatedAt && (
                                <div className="flex items-center gap-2 text-white/90">
                                    <Calendar className="w-4 h-4" />
                                    <span>อัปเดตล่าสุด: {new Date(content.updatedAt).toLocaleDateString('th-TH', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm p-6 md:p-10">
                    {content?.content ? (
                        <div className="prose prose-lg prose-purple max-w-none">
                            <div
                                className="text-gray-700 leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: content.content }}
                            />
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-600 mb-4">ยังไม่มีเนื้อหานโยบายสำหรับหมอดู</p>
                            <p className="text-sm text-gray-500">กรุณาติดต่อผู้ดูแลระบบ</p>
                        </div>
                    )}

                    {/* Back Button */}
                    <div className="mt-12 pt-8 border-t border-gray-200">
                        <Link to="/advisor-dashboard">
                            <Button variant="outline" className="gap-2">
                                <ArrowLeft className="w-4 h-4" />
                                กลับหน้าแดชบอร์ด
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};
