import React, { useState, useEffect } from 'react';
import axiosApi from '../../services/axios';
import { AdminLayout } from '../../components/admin/AdminLayout';
import {
    Plus,
    Search,
    Filter,
    Edit3,
    Trash2,
    X,
    Image as ImageIcon
} from 'lucide-react';
import Swal from 'sweetalert2';

// Editor Imports
import { EditorState, convertToRaw, ContentState } from 'draft-js';
import { Editor } from 'react-draft-wysiwyg';
import draftToHtml from 'draftjs-to-html';
import htmlToDraft from 'html-to-draftjs';
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';

export const AdminArticlesPage = () => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentArticle, setCurrentArticle] = useState(null);

    const [form, setForm] = useState({
        title: '',
        excerpt: '',
        // content field will be handled via editorState on submit
        category: '',
        tags: '',
        isFeatured: false,
        isPublished: false,
        coverImage: null
    });

    // Rich Text Editor State
    const [editorState, setEditorState] = useState(EditorState.createEmpty());

    const [imagePreview, setImagePreview] = useState(null);

    useEffect(() => {
        fetchArticles();
    }, []);

    const fetchArticles = async () => {
        try {
            setLoading(true);
            const { data } = await axiosApi.get('/articles?limit=100'); // Fetch more for admin
            setArticles(data.data);
        } catch (error) {
            console.error('Error fetching articles:', error);
            Swal.fire('Error', 'ไม่สามารถดึงข้อมูลบทความได้', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setForm(prev => ({ ...prev, coverImage: file }));
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const onEditorStateChange = (newEditorState) => {
        setEditorState(newEditorState);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Convert Editor Content to HTML
        const rawContentState = convertToRaw(editorState.getCurrentContent());
        const htmlContent = draftToHtml(rawContentState);

        const formData = new FormData();
        formData.append('title', form.title);
        formData.append('excerpt', form.excerpt);
        formData.append('content', htmlContent); // Send HTML content
        formData.append('category', form.category);
        formData.append('tags', form.tags);
        formData.append('isFeatured', form.isFeatured);
        formData.append('isPublished', form.isPublished);

        if (form.coverImage && typeof form.coverImage !== 'string') {
            formData.append('coverImage', form.coverImage);
        }

        try {
            if (isEditing) {
                await axiosApi.put(`/articles/${currentArticle._id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                Swal.fire('Success', 'อัปเดตบทความเรียบร้อยแล้ว', 'success');
            } else {
                await axiosApi.post('/articles', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                Swal.fire('Success', 'สร้างบทความใหม่เรียบร้อยแล้ว', 'success');
            }
            setIsModalOpen(false);
            fetchArticles();
        } catch (error) {
            console.error('Error saving article:', error);
            Swal.fire('Error', 'เกิดข้อผิดพลาดในการบันทึกบทความ', 'error');
        }
    };

    const openCreateModal = () => {
        setIsEditing(false);
        setForm({
            title: '',
            excerpt: '',
            category: '',
            tags: '',
            isFeatured: false,
            isPublished: false,
            coverImage: null
        });
        setEditorState(EditorState.createEmpty()); // Clear editor
        setImagePreview(null);
        setIsModalOpen(true);
    };

    const openEditModal = (article) => {
        setIsEditing(true);
        setCurrentArticle(article);

        // Setup Editor with existing HTML content
        let newEditorState = EditorState.createEmpty();
        if (article.content) {
            const blocksFromHtml = htmlToDraft(article.content);
            if (blocksFromHtml) {
                const { contentBlocks, entityMap } = blocksFromHtml;
                const contentState = ContentState.createFromBlockArray(contentBlocks, entityMap);
                newEditorState = EditorState.createWithContent(contentState);
            }
        }

        setForm({
            title: article.title,
            excerpt: article.excerpt || '',
            category: article.category,
            tags: Array.isArray(article.tags) ? article.tags.join(', ') : article.tags,
            isFeatured: article.isFeatured,
            isPublished: article.isPublished,
            coverImage: article.coverImage?.url || null
        });
        setEditorState(newEditorState);
        setImagePreview(article.coverImage?.url || null);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: "คุณจะไม่สามารถกู้คืนบทความนี้ได้!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'ใช่, ลบเลย!',
            cancelButtonText: 'ยกเลิก'
        });

        if (result.isConfirmed) {
            try {
                await axiosApi.delete(`/articles/${id}`);
                Swal.fire('Deleted!', 'ลบบทความเรียบร้อยแล้ว', 'success');
                fetchArticles();
            } catch (error) {
                console.error('Error deleting article:', error);
                Swal.fire('Error', 'เกิดข้อผิดพลาดในการลบบทความ', 'error');
            }
        }
    };

    // Filter Logic
    const filteredArticles = articles.filter(article => {
        const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'all' || article.category === filterCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <AdminLayout>
            <div className="p-6 bg-gray-50 min-h-screen">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">จัดการบทความ</h1>
                        <p className="text-gray-500">สร้าง, แก้ไข และจัดการบทความทั้งหมด</p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center gap-2 hover:bg-purple-700 transition-colors shadow-sm"
                    >
                        <Plus className="w-5 h-5" />
                        สร้างบทความใหม่
                    </button>
                </div>

                {/* Filters */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
                    {/* Search and Filter UI kept same */}
                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200 w-full md:w-80">
                        <Search className="w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="ค้นหาบทความ..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-transparent border-none focus:outline-none text-sm w-full"
                        />
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <Filter className="w-5 h-5 text-gray-400" />
                        <select
                            className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block w-full p-2.5"
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                        >
                            <option value="all">ทุกหมวดหมู่</option>
                            <option value="astrology">โหราศาสตร์</option>
                            <option value="tarot">ไพ่ยิปซี</option>
                            <option value="palmistry">ลายมือ</option>
                            <option value="fengshui">ฮวงจุ้ย</option>
                            <option value="numerology">เลขศาสตร์</option>
                        </select>
                    </div>
                </div>

                {/* Articles Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase">บทความ</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase">หมวดหมู่</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-center">สถานะ</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-center">ผู้ชม</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-center">วันที่เผยแพร่</th>
                                    <th className="p-4 text-xs font-semibold text-gray-500 uppercase text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan="6" className="p-8 text-center text-gray-500">กำลังโหลดข้อมูล...</td>
                                    </tr>
                                ) : filteredArticles.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="p-8 text-center text-gray-500">ไม่พบข้อมูลบทความ</td>
                                    </tr>
                                ) : (
                                    filteredArticles.map((article) => (
                                        <tr key={article._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden flex-shrink-0">
                                                        {article.coverImage ? (
                                                            <img src={article.coverImage.url} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-purple-100 text-purple-500">
                                                                <ImageIcon className="w-6 h-6" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900 line-clamp-1">{article.title}</p>
                                                        <p className="text-xs text-gray-500 line-clamp-1">{article.excerpt}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs font-medium">
                                                    {article.category}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center">
                                                <span className={`px-2 py-1 rounded text-xs font-medium ${article.isPublished
                                                        ? 'bg-green-50 text-green-700'
                                                        : 'bg-yellow-50 text-yellow-700'
                                                    }`}>
                                                    {article.isPublished ? 'เผยแพร่แล้ว' : 'ร่าง'}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center text-sm text-gray-600">
                                                {article.views || 0}
                                            </td>
                                            <td className="p-4 text-center text-sm text-gray-600">
                                                {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('th-TH') : '-'}
                                            </td>
                                            <td className="p-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(article)}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="แก้ไข"
                                                    >
                                                        <Edit3 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(article._id)}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="ลบ"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Modal Form */}
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
                        <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            <div className="p-6 md:p-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                    {isEditing ? 'แก้ไขบทความ' : 'สร้างบทความใหม่'}
                                </h2>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Cover Image */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            รูปปกบทความ
                                        </label>
                                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-purple-500 transition-colors bg-gray-50 text-center">
                                            {imagePreview ? (
                                                <div className="relative inline-block">
                                                    <img src={imagePreview} alt="Preview" className="max-h-64 rounded-lg shadow-md" />
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setImagePreview(null);
                                                            setForm(prev => ({ ...prev, coverImage: null }));
                                                        }}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-lg hover:bg-red-600"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <label className="cursor-pointer block">
                                                    <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                                    <p className="text-gray-600 mb-2">คลิกเพื่ออัปโหลดรูปภาพ</p>
                                                    <p className="text-xs text-gray-500">PNG, JPG (สูงสุด 5MB)</p>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleImageChange}
                                                        className="hidden"
                                                    />
                                                </label>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">หัวข้อบทความ</label>
                                                <input
                                                    type="text"
                                                    name="title"
                                                    value={form.title}
                                                    onChange={handleInputChange}
                                                    required
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                    placeholder="ชื่อบทความที่น่าสนใจ..."
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">คำเกริ่นนำ (Excerpt)</label>
                                                <textarea
                                                    name="excerpt"
                                                    value={form.excerpt}
                                                    onChange={handleInputChange}
                                                    rows="3"
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                    placeholder="สรุปย่อๆ เกี่ยวกับบทความ..."
                                                ></textarea>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">หมวดหมู่</label>
                                                <select
                                                    name="category"
                                                    value={form.category}
                                                    onChange={handleInputChange}
                                                    required
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                >
                                                    <option value="">เลือกหมวดหมู่</option>
                                                    <option value="astrology">โหราศาสตร์</option>
                                                    <option value="tarot">ไพ่ยิปซี</option>
                                                    <option value="palmistry">ลายมือ</option>
                                                    <option value="fengshui">ฮวงจุ้ย</option>
                                                    <option value="numerology">เลขศาสตร์</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Tags (คั่นด้วยจุลภาค)</label>
                                                <input
                                                    type="text"
                                                    name="tags"
                                                    value={form.tags}
                                                    onChange={handleInputChange}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                    placeholder="เช่น ดวงความรัก, การงาน, 2567"
                                                />
                                            </div>

                                            <div className="flex gap-6 mt-6">
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        name="isPublished"
                                                        checked={form.isPublished}
                                                        onChange={handleInputChange}
                                                        className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                                                    />
                                                    <span className="text-sm font-medium text-gray-700">เผยแพร่ทันที</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        name="isFeatured"
                                                        checked={form.isFeatured}
                                                        onChange={handleInputChange}
                                                        className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                                                    />
                                                    <span className="text-sm font-medium text-gray-700">บทความแนะนำ</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Rich Text Editor */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">เนื้อหาบทความ</label>
                                        <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-purple-500">
                                            <Editor
                                                editorState={editorState}
                                                onEditorStateChange={onEditorStateChange}
                                                wrapperClassName="demo-wrapper"
                                                editorClassName="px-4 py-2 min-h-[300px] bg-white"
                                                toolbarClassName="border-b border-gray-200 bg-gray-50"
                                                toolbar={{
                                                    options: ['inline', 'blockType', 'fontSize', 'list', 'textAlign', 'link', 'embedded', 'emoji', 'image', 'remove', 'history'],
                                                    inline: { inDropdown: false },
                                                    list: { inDropdown: true },
                                                    textAlign: { inDropdown: true },
                                                    link: { inDropdown: true },
                                                    history: { inDropdown: true },
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                        <button
                                            type="button"
                                            onClick={() => setIsModalOpen(false)}
                                            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                                        >
                                            ยกเลิก
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 font-medium shadow-md hover:shadow-lg transition-all"
                                        >
                                            {isEditing ? 'บันทึกการแก้ไข' : 'สร้างบทความ'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};
