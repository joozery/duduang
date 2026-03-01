import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Save, BookOpen, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';

// Rich Text Editor Imports
import { EditorState, convertToRaw, ContentState } from 'draft-js';
import { Editor } from 'react-draft-wysiwyg';
import draftToHtml from 'draftjs-to-html';
import htmlToDraft from 'html-to-draftjs';
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';

export const AdminAdvisorPolicyPage = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [title, setTitle] = useState('');
    const [editorState, setEditorState] = useState(EditorState.createEmpty());

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com/api'}/site-settings/advisor_policy`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await response.json();

            if (data.success && data.data) {
                setTitle(data.data.title || '');

                // Convert existing content to EditorState
                const content = data.data.content || '';
                if (content) {
                    // Try to parse as HTML first
                    const blocksFromHtml = htmlToDraft(content);
                    if (blocksFromHtml) {
                        const { contentBlocks, entityMap } = blocksFromHtml;
                        const contentState = ContentState.createFromBlockArray(contentBlocks, entityMap);
                        setEditorState(EditorState.createWithContent(contentState));
                    }
                }
            }
        } catch (error) {
            console.error('Failed to fetch settings:', error);
            Swal.fire('Error', 'ไม่สามารถโหลดข้อมูลได้', 'error');
        } finally {
            setLoading(false);
        }
    };

    const onEditorStateChange = (newEditorState) => {
        setEditorState(newEditorState);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // Convert Editor Content to HTML
            const rawContentState = convertToRaw(editorState.getCurrentContent());
            const htmlContent = draftToHtml(rawContentState);

            const payload = {
                title,
                content: htmlContent
            };

            const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://api.xn--24-3qi3ca8iof.com/api'}/site-settings/advisor_policy`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'บันทึกสำเร็จ',
                    timer: 1500,
                    showConfirmButton: false
                });
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error('Save error:', error);
            Swal.fire('Error', 'บันทึกไม่สำเร็จ: ' + error.message, 'error');
        } finally {
            setSaving(false);
        }
    };

    const uploadImageCallBack = async (file) => {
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
                return { data: { link: data.data.url } };
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error('Image upload failed:', error);
            throw error;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="py-6 min-h-screen bg-gray-50">
            <div className="max-w-6xl mx-auto px-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                            <BookOpen className="w-8 h-8 text-purple-600" />
                            นโยบายสำหรับหมอดู
                        </h1>
                        <p className="text-gray-600 mt-2 ml-11">จัดการเนื้อหา ข้อตกลง และระเบียบการใช้งานสำหรับหมอดู</p>
                    </div>
                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-200"
                    >
                        <Save className="w-4 h-4" />
                        {saving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Editor Column */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="p-6 shadow-md border-gray-100">
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        หัวข้อเอกสาร
                                    </label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 placeholder-gray-400 bg-white"
                                        placeholder="เช่น ข้อตกลงการให้บริการหมอดู (Terms for Advisors)"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        เนื้อหา
                                    </label>
                                    <div className="border border-gray-300 rounded-lg bg-white focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-transparent transition-all shadow-sm z-10 relative">
                                        <Editor
                                            editorState={editorState}
                                            onEditorStateChange={onEditorStateChange}
                                            wrapperClassName="demo-wrapper"
                                            editorClassName="px-4 py-3 min-h-[400px] prose max-w-none"
                                            toolbarClassName="border-b border-gray-200 bg-gray-50 sticky top-0 z-20"
                                            placeholder="พิมพ์เนื้อหาที่นี่..."
                                            toolbar={{
                                                options: ['inline', 'blockType', 'fontSize', 'list', 'textAlign', 'link', 'emoji', 'image', 'history'],
                                                inline: { inDropdown: false },
                                                list: { inDropdown: true },
                                                textAlign: { inDropdown: true },
                                                link: { inDropdown: true },
                                                history: { inDropdown: true },
                                                image: {
                                                    uploadCallback: uploadImageCallBack,
                                                    previewImage: true,
                                                    alt: { present: true, mandatory: false },
                                                    inputAccept: 'image/gif,image/jpeg,image/jpg,image/png,image/svg'
                                                }
                                            }}
                                        />
                                    </div>
                                    <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                                        <AlertCircle className="w-3 h-3" />
                                        เนื้อหาจะถูกบันทึกเป็นรูปแบบ HTML เพื่อการแสดงผลที่สวยงาม
                                    </p>
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Sidebar / Tips Column */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card className="p-6 sticky top-6 border-l-4 border-purple-500 shadow-md">
                            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-purple-600" />
                                คำแนะนำ
                            </h3>
                            <div className="space-y-4 text-sm text-gray-600">
                                <p>
                                    เครื่องมือนี้ช่วยให้คุณสามารถจัดรูปแบบข้อความได้เหมือนการเขียนบทความ:
                                </p>
                                <ul className="space-y-2 list-disc pl-5">
                                    <li>ใช้ <b>ตัวหนา</b> เพื่อเน้นข้อความสำคัญ</li>
                                    <li>จัดหัวข้อด้วย <span className="font-mono bg-gray-100 px-1 rounded">H1, H2</span> เพื่อให้อ่านง่าย</li>
                                    <li>ใช้รายการ (List) แบ่งข้อย่อย</li>
                                    <li>แทรกรูปภาพประกอบเพื่อให้เข้าใจง่ายขึ้น</li>
                                </ul>
                                <div className="p-4 bg-purple-50 rounded-lg text-purple-800 text-xs mt-4">
                                    <strong>Tips:</strong> คุณสามารถ Copy & Paste เนื้อหาจาก Word หรือ Docs มาวางได้เลย โดยระบบจะพยายามรักษาการจัดรูปแบบไว้ให้มากที่สุด
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
