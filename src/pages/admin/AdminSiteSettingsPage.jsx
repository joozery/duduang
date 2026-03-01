import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Save, FileText, Shield, Image as ImageIcon } from 'lucide-react';

export const AdminSiteSettingsPage = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [activeTab, setActiveTab] = useState('privacy_policy');

    const [settings, setSettings] = useState({
        privacy_policy: { title: '', content: '' },
        terms_of_service: { title: '', content: '' },
        advisor_policy: { title: '', content: '' }
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com/api'}/site-settings`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();

            if (data.success) {
                const settingsMap = {};
                data.data.forEach(setting => {
                    settingsMap[setting.key] = {
                        title: setting.title,
                        content: setting.content
                    };
                });
                setSettings(prev => ({ ...prev, ...settingsMap }));
            }
        } catch (error) {
            console.error('Failed to fetch settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (key) => {
        setSaving(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com/api'}/site-settings/${key}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(settings[key])
            });

            const data = await response.json();

            if (data.success) {
                alert('บันทึกสำเร็จ!');
            } else {
                alert('เกิดข้อผิดพลาด: ' + data.message);
            }
        } catch (error) {
            console.error('Save error:', error);
            alert('เกิดข้อผิดพลาดในการบันทึก');
        } finally {
            setSaving(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingImage(true);
        const formData = new FormData();
        formData.append('image', file);
        formData.append('folder', 'dudung/site-settings');

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com/api'}/upload/image`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                const imageUrl = data.data.url;
                const markdownImage = `\n![คำอธิบายรูปภาพ](${imageUrl})\n`;

                setSettings(prev => ({
                    ...prev,
                    [activeTab]: {
                        ...prev[activeTab],
                        content: (prev[activeTab]?.content || '') + markdownImage
                    }
                }));
            } else {
                alert('อัปโหลดล้มเหลว: ' + (data.message || 'Unknown error'));
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('เกิดข้อผิดพลาดในการอัปโหลด');
        } finally {
            setUploadingImage(false);
            e.target.value = null;
        }
    };

    const tabs = [
        { key: 'privacy_policy', label: 'นโยบายความเป็นส่วนตัว', icon: Shield },
        { key: 'terms_of_service', label: 'ข้อกำหนดการใช้งาน', icon: FileText }
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="py-6">
            <div className="max-w-6xl">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">จัดการเนื้อหาเว็บไซต์</h1>
                    <p className="text-gray-600 mt-2">แก้ไขนโยบายและข้อกำหนดต่างๆ</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mb-6 border-b border-gray-200">
                    {tabs.map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 ${activeTab === tab.key
                                    ? 'border-primary-600 text-primary-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <Icon className="w-5 h-5" />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Content Editor */}
                <Card className="p-6">
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                หัวข้อ
                            </label>
                            <input
                                type="text"
                                value={settings[activeTab]?.title || ''}
                                onChange={(e) => setSettings(prev => ({
                                    ...prev,
                                    [activeTab]: { ...prev[activeTab], title: e.target.value }
                                }))}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                placeholder="ระบุหัวข้อ"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                เนื้อหา
                            </label>
                            <div className="mb-2">
                                <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md cursor-pointer text-sm font-medium transition-colors">
                                    <ImageIcon className="w-4 h-4" />
                                    {uploadingImage ? 'กำลังอัปโหลด...' : 'แทรกรูปภาพ'}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleImageUpload}
                                        disabled={uploadingImage}
                                    />
                                </label>
                            </div>
                            <textarea
                                value={settings[activeTab]?.content || ''}
                                onChange={(e) => setSettings(prev => ({
                                    ...prev,
                                    [activeTab]: { ...prev[activeTab], content: e.target.value }
                                }))}
                                rows={20}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
                                placeholder="ระบุเนื้อหา (รองรับ Markdown)"
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                💡 รองรับ Markdown: **ตัวหนา**, *ตัวเอียง*, # หัวข้อ, - รายการ
                            </p>
                        </div>

                        <div className="flex justify-end">
                            <Button
                                onClick={() => handleSave(activeTab)}
                                disabled={saving}
                                className="flex items-center gap-2"
                            >
                                <Save className="w-4 h-4" />
                                {saving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};
