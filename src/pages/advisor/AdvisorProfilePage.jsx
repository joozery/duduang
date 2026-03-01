import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    User,
    Mail,
    Phone,
    Camera,
    Save,
    X,
    Edit2,
    Star,
    Shield,
    Award,
    DollarSign,
    Users,
    Clock,
    Calendar,
    FileText,
    CheckCircle,
    Sparkles,
    TrendingUp,
    Eye,
    Image as ImageIcon,
    Download,
    Settings,
    Bell,
    Video,
    Coins,
    Crown
} from 'lucide-react';
import Swal from 'sweetalert2';
import axiosInstance from '../../services/axios';

export const AdvisorProfilePage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [advisor, setAdvisor] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');
    const [allSpecialties, setAllSpecialties] = useState([]);
    const [ranks, setRanks] = useState([]);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const fileInputRef = useRef(null);
    const idCardInputRef = useRef(null);
    const certificateInputRef = useRef(null);
    const [isUploadingDoc, setIsUploadingDoc] = useState(false);

    useEffect(() => {
        const fetchSpecialties = async () => {
            try {
                const res = await axiosInstance.get('/specialties');
                if (res.data.success) {
                    const grouped = res.data.data.reduce((acc, curr) => {
                        const category = curr.category || 'อื่นๆ';
                        if (!acc[category]) {
                            acc[category] = [];
                        }
                        acc[category].push(curr);
                        return acc;
                    }, {});
                    setAllSpecialties(grouped);
                }
            } catch (error) {
                console.error('Error fetching specialties:', error);
            }
        };

        if (user?.role === 'advisor') {
            fetchSpecialties();
            fetchRanks();
        }
    }, [user]);

    const fetchRanks = async () => {
        try {
            const response = await axiosInstance.get('/advisor-ranks');
            if (response.data.success) {
                // Sort by level ascending
                setRanks(response.data.data.sort((a, b) => a.level - b.level));
            }
        } catch (error) {
            console.error('Error fetching ranks:', error);
        }
    };

    const toggleSpecialty = (name) => {
        setFormData(prev => {
            const current = prev.specialties || [];
            if (current.includes(name)) {
                return { ...prev, specialties: current.filter(s => s !== name) };
            } else {
                return { ...prev, specialties: [...current, name] };
            }
        });
    };

    const [formData, setFormData] = useState({
        displayName: '',
        description: '',
        videoPrice: '',
        phonePrice: '',
        sessionDuration: '30',
        trialPrice: '',
        quickQuestionPrice: '',
        otherServicePrice: '',
        fortuneTellingRules: '',
        experience: '',
        specialties: [],
        availability: {},
        contactMethods: {
            chat: true,
            phone: false,
            video: false
        },
        enableVideoCall: false,
        enablePhoneCall: false,
        enableTrial: false,
        enableQuickQuestion: false,
        enableOtherService: false,
        otherServicePrices: [], // Array of { specialty, price }
        coverImage: null,
        coverImagePreview: null
    });

    useEffect(() => {
        if (user?.role === 'advisor') {
            fetchAdvisorProfile();
        }
    }, [user]);

    const fetchAdvisorProfile = async () => {
        try {
            setIsLoading(true);
            const response = await axiosInstance.get('/advisors');
            if (response.data.success) {
                const advisors = response.data.data;
                const myAdvisor = advisors.find(a => a.user?._id === user?.id || a.user?._id === user?._id);

                if (myAdvisor) {
                    setAdvisor(myAdvisor);
                    setFormData({
                        displayName: myAdvisor.displayName || '',
                        description: myAdvisor.description || '',
                        videoPrice: myAdvisor.videoPrice || '',
                        phonePrice: myAdvisor.phonePrice || '',
                        sessionDuration: myAdvisor.sessionDuration || '30',
                        trialPrice: myAdvisor.trialPrice || '',
                        quickQuestionPrice: myAdvisor.quickQuestionPrice || '',
                        otherServicePrice: myAdvisor.otherServicePrice || '',
                        fortuneTellingRules: myAdvisor.fortuneTellingRules || '',
                        experience: myAdvisor.experience || '',
                        specialties: myAdvisor.specialties || [],
                        availability: myAdvisor.availability || {},
                        contactMethods: myAdvisor.contactMethods || {
                            chat: true,
                            phone: false,
                            video: false
                        },
                        enableVideoCall: myAdvisor.contactMethods?.video || false,
                        enablePhoneCall: myAdvisor.contactMethods?.phone || false,
                        enableTrial: myAdvisor.enableTrial || false,
                        enableQuickQuestion: !!myAdvisor.quickQuestionPrice,
                        enableOtherService: myAdvisor.enableOtherService || false,
                        otherServicePrices: myAdvisor.otherServicePrices || [],
                        coverImage: null,
                        coverImagePreview: null
                    });
                }
            }
        } catch (err) {
            console.error('Error fetching advisor profile:', err);
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: 'ไม่สามารถโหลดข้อมูลได้',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e, fieldName) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                Swal.fire({ icon: 'error', title: 'ไฟล์ไม่ถูกต้อง', text: 'กรุณาเลือกไฟล์รูปภาพเท่านั้น' });
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                Swal.fire({ icon: 'error', title: 'ไฟล์ใหญ่เกินไป', text: 'กรุณาเลือกไฟล์ที่มีขนาดไม่เกิน 5MB' });
                return;
            }
            setFormData(prev => ({
                ...prev,
                [fieldName]: file,
                [`${fieldName}Preview`]: URL.createObjectURL(file)
            }));
        }
    };

    const handleContactMethodChange = (method) => {
        setFormData(prev => ({
            ...prev,
            contactMethods: {
                ...prev.contactMethods,
                [method]: !prev.contactMethods[method]
            }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            if (formData.coverImage) {
                const fd = new FormData();
                fd.append('coverImage', formData.coverImage);
                await axiosInstance.put(`/advisors/${advisor._id}/cover-image`, fd, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            const response = await axiosInstance.put(`/advisors/${advisor._id}`, {
                displayName: formData.displayName,
                description: formData.description,
                videoPrice: parseFloat(formData.videoPrice) || 0,
                phonePrice: parseFloat(formData.phonePrice) || 0,
                sessionDuration: parseInt(formData.sessionDuration) || 30,
                enableTrial: formData.enableTrial,
                trialPrice: parseFloat(formData.trialPrice) || 0,
                enableOtherService: formData.enableOtherService,
                otherServicePrice: parseFloat(formData.otherServicePrice) || 0,
                otherServicePrices: formData.otherServicePrices,
                quickQuestionPrice: formData.enableQuickQuestion ? parseFloat(formData.quickQuestionPrice) || 0 : 0,
                experience: parseInt(formData.experience) || 0,
                specialties: formData.specialties,
                contactMethods: {
                    chat: formData.contactMethods.chat,
                    phone: formData.enablePhoneCall,
                    video: formData.enableVideoCall
                },
                fortuneTellingRules: formData.fortuneTellingRules || ''
            });

            if (response.data.success) {
                await fetchAdvisorProfile();
                setIsEditing(false);
                setFormData(prev => ({ ...prev, coverImage: null, coverImagePreview: null }));
                Swal.fire({
                    icon: 'success',
                    title: 'บันทึกสำเร็จ!',
                    text: 'ข้อมูลโปรไฟล์ของคุณได้รับการอัปเดตแล้ว',
                    confirmButtonColor: '#9333ea',
                    timer: 2000
                });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'เกิดข้อผิดพลาด',
                text: error.response?.data?.message || 'ไม่สามารถบันทึกข้อมูลได้',
                confirmButtonColor: '#9333ea'
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleAvatarClick = () => fileInputRef.current?.click();

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            setIsUploadingAvatar(true);
            const fd = new FormData();
            fd.append('image', file);
            fd.append('folder', 'dudung/advisors/profiles');
            const uploadRes = await axiosInstance.post('/upload/image', fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (uploadRes.data.success) {
                const url = uploadRes.data.data.url;
                await axiosInstance.put(`/users/${user?._id || user?.id}`, { avatar: url });
                await fetchAdvisorProfile();
                Swal.fire({ icon: 'success', title: 'อัปโหลดสำเร็จ!', timer: 2000 });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsUploadingAvatar(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        fetchAdvisorProfile();
    };

    if (isLoading) return <div className="min-h-screen flex items-center justify-center">กำลังโหลด...</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 py-8">
            <div className="max-w-7xl mx-auto px-4">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">โปรไฟล์หมอดู</h1>
                </div>

                <div className="grid lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-4">
                            <div className="flex flex-col items-center">
                                <div className="relative">
                                    <img
                                        src={advisor.user?.avatar || 'https://via.placeholder.com/150'}
                                        className="w-24 h-24 rounded-full object-cover shadow-lg"
                                        alt="Avatar"
                                    />
                                    <button onClick={handleAvatarClick} className="absolute bottom-0 right-0 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white">
                                        <Camera className="w-4 h-4" />
                                    </button>
                                    <input ref={fileInputRef} type="file" onChange={handleAvatarChange} className="hidden" />
                                </div>
                                <h2 className="text-lg font-bold mt-4">{advisor.displayName}</h2>
                                <div className={`mt-3 px-3 py-1 rounded-full text-xs font-semibold ${advisor.isVerified ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                    {advisor.isVerified ? 'ยืนยันแล้ว' : 'รอการอนุมัติ'}
                                </div>
                            </div>
                            <div className="mt-6 pt-6 border-t space-y-3">
                                <div className="flex justify-between text-sm"><span>คะแนน</span><span className="font-bold">{advisor.rating?.toFixed(1) || '0.0'}</span></div>
                                <div className="flex justify-between text-sm"><span>รายได้</span><span className="font-bold text-purple-600">{advisor.earnings?.toLocaleString()} บาท</span></div>
                                <div className="flex justify-between text-sm"><span>ยอดบริการ</span><span className="font-bold text-gray-700">{advisor.totalSessions || 0} ครั้ง</span></div>
                            </div>

                            {/* Rank Progress - Level Style */}
                            {(() => {
                                if (ranks.length === 0) return null;

                                // Current Rank Logic
                                const currentRankObj = ranks.find(r => r.name === advisor.rank) || ranks.find(r => r.level === 1);
                                if (!currentRankObj) return null;

                                const nextRankObj = ranks.find(r => r.level === currentRankObj.level + 1);
                                const currentSessions = advisor.totalSessions || 0;

                                // Max Level Case
                                if (!nextRankObj) {
                                    return (
                                        <div className="mt-6 pt-6 border-t relative">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-300 to-yellow-500 flex items-center justify-center text-white shadow-sm ring-2 ring-amber-100">
                                                        <Crown className="w-4 h-4 fill-white" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Current Rank</p>
                                                        <p className="text-sm font-bold text-amber-500">{currentRankObj.name}</p>
                                                    </div>
                                                </div>
                                                <div className="px-2 py-1 bg-amber-100 text-amber-700 rounded text-xs font-bold">
                                                    MAX LEVEL
                                                </div>
                                            </div>
                                            <div className="w-full h-6 bg-gray-100 rounded-full border border-gray-200 relative overflow-hidden ring-1 ring-gray-100">
                                                <div className="absolute inset-0 bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 w-full animate-pulse-slow"></div>
                                                <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white drop-shadow-md">
                                                    LEGENDARY
                                                </div>
                                            </div>
                                        </div>
                                    );
                                }

                                // Level Progress Logic
                                const prevReq = currentRankObj.requiredSessions || 0;
                                const nextReq = nextRankObj.requiredSessions;
                                const range = nextReq - prevReq;
                                const currentInLevel = Math.max(0, currentSessions - prevReq);
                                const percent = Math.min(100, Math.max(0, (currentInLevel / range) * 100));

                                return (
                                    <div className="mt-6 pt-6 border-t">
                                        {/* Rank Info Header */}
                                        <div className="flex items-end justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 shadow-sm ring-2 ring-purple-50">
                                                    <span className="text-sm font-black">{currentRankObj.level}</span>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Current</p>
                                                    <p className="text-sm font-bold text-gray-800">{currentRankObj.name}</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end opacity-60">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Next</p>
                                                <p className="text-xs font-bold text-gray-800">{nextRankObj.name}</p>
                                            </div>
                                        </div>

                                        {/* XP Bar */}
                                        <div className="relative w-full h-6 bg-gray-100 rounded-full shadow-inner border border-gray-200 overflow-hidden group">
                                            {/* Pattern Overlay */}
                                            <div className="absolute inset-0 opacity-30 z-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNCIgaGVpZ2h0PSI0IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxwYXRoIGQ9Ik0xIDNoMXYxSDF6IiBmaWxsPSIjMDAwIiBmaWxsLW9wYWNpdHk9Ii4xIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiLz48L3N2Zz4=')]"></div>

                                            {/* Fill */}
                                            <div
                                                className="h-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 relative transition-all duration-1000 ease-out"
                                                style={{ width: `${percent}%` }}
                                            >
                                                {/* Glare/Shine */}
                                                <div className="absolute top-0 left-0 w-full h-[50%] bg-gradient-to-b from-white/30 to-transparent"></div>
                                                <div className="absolute top-0 right-0 h-full w-4 bg-gradient-to-l from-white/20 to-transparent"></div>
                                            </div>

                                            {/* Text Overlay */}
                                            <div className="absolute inset-0 flex items-center justify-center z-10 w-full px-3">
                                                <div className="flex justify-between w-full text-[10px] font-bold tracking-tight">
                                                    <span className={`text-shadow-sm transition-colors ${percent > 10 ? 'text-white' : 'text-gray-500'}`}>
                                                        EXP {currentSessions}
                                                    </span>
                                                    <span className={`text-shadow-sm transition-colors ${percent > 90 ? 'text-white' : 'text-gray-600'}`}>
                                                        {nextReq}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Subtext */}
                                        <div className="flex justify-between items-center mt-2">
                                            <span className="text-[10px] font-medium text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">
                                                {percent.toFixed(0)}% Completed
                                            </span>
                                            <span className="text-[10px] text-gray-400">
                                                ต้องการอีก <span className="font-bold text-gray-600">{nextReq - currentSessions}</span> ครั้ง
                                            </span>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>

                    <div className="lg:col-span-3">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-bold">ข้อมูลโปรไฟล์</h3>
                                    {!isEditing && <button type="button" onClick={() => setIsEditing(true)} className="text-purple-600 font-bold">แก้ไข</button>}
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div><label className="block text-sm font-bold mb-1">ชื่อที่แสดง</label><input type="text" name="displayName" value={formData.displayName} onChange={handleChange} disabled={!isEditing} className="w-full p-2 border rounded" /></div>
                                    <div><label className="block text-sm font-bold mb-1">ประสบการณ์ (ปี)</label><input type="number" name="experience" value={formData.experience} onChange={handleChange} disabled={!isEditing} className="w-full p-2 border rounded" /></div>
                                </div>

                                <div><label className="block text-sm font-bold mb-1">คำอธิบาย</label><textarea name="description" value={formData.description} onChange={handleChange} disabled={!isEditing} rows={4} className="w-full p-2 border rounded" /></div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">ความเชี่ยวชาญ</label>
                                    <div className="flex flex-wrap gap-2">
                                        {isEditing ? (
                                            Object.entries(allSpecialties).map(([cat, items]) => (
                                                <div key={cat} className="w-full">
                                                    <p className="text-xs font-bold text-gray-500 uppercase mt-2">{cat}</p>
                                                    <div className="flex flex-wrap gap-2 mt-1">
                                                        {items.map(item => (
                                                            <button key={item.name} type="button" onClick={() => toggleSpecialty(item.name)} className={`px-2 py-1 text-xs rounded-full border ${formData.specialties.includes(item.name) ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}>{item.name}</button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            formData.specialties.map(s => <span key={s} className="px-2 py-1 bg-purple-100 text-purple-600 rounded-full text-xs">{s}</span>)
                                        )}
                                    </div>
                                </div>

                                {/* Service Config */}
                                <div className="space-y-4 pt-4 border-t">
                                    <h4 className="font-bold flex items-center gap-2"><DollarSign className="w-5 h-5" /> ตั้งค่าบริการ</h4>

                                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                                        <h5 className="font-bold text-purple-800">1. โทรเสียง/วิดีโอคอล</h5>
                                        <div className="flex gap-4 my-2">
                                            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={formData.enableVideoCall} onChange={e => setFormData(p => ({ ...p, enableVideoCall: e.target.checked }))} disabled={!isEditing} /> วิดีโอคอล</label>
                                            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={formData.enablePhoneCall} onChange={e => setFormData(p => ({ ...p, enablePhoneCall: e.target.checked }))} disabled={!isEditing} /> โทรเสียง</label>
                                        </div>
                                        {(formData.enableVideoCall || formData.enablePhoneCall) && (
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-2 gap-4">
                                                    {formData.enableVideoCall && (
                                                        <div><label className="block text-xs font-bold text-purple-600">ราคาวิดีโอคอล (เครดิต)</label><input type="number" name="videoPrice" value={formData.videoPrice} onChange={handleChange} disabled={!isEditing} className="w-full p-2 border rounded border-purple-200" /></div>
                                                    )}
                                                    {formData.enablePhoneCall && (
                                                        <div><label className="block text-xs font-bold text-blue-600">ราคาโทรเสียง (เครดิต)</label><input type="number" name="phonePrice" value={formData.phonePrice} onChange={handleChange} disabled={!isEditing} className="w-full p-2 border rounded border-blue-200" /></div>
                                                    )}
                                                </div>
                                                <div><label className="block text-xs font-bold text-gray-600">เวลานาทีต่อรอบ (ใช้ร่วมกัน)</label><input type="number" name="sessionDuration" value={formData.sessionDuration} onChange={handleChange} disabled={!isEditing} className="w-full p-2 border rounded" /></div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                                        <h5 className="font-bold text-orange-800">2. ทดลองดูสด/โทรเสียง (10 นาที)</h5>
                                        <div className="flex items-center gap-2 my-2"><input type="checkbox" checked={formData.enableTrial} onChange={e => setFormData(p => ({ ...p, enableTrial: e.target.checked }))} disabled={!isEditing} /> เปิดบริการทดลองดูสด/โทรเสียง</div>
                                        {formData.enableTrial && (
                                            <div><label className="block text-xs font-bold">ราคา</label><input type="number" name="trialPrice" value={formData.trialPrice} onChange={handleChange} disabled={!isEditing} className="w-full p-2 border rounded" /></div>
                                        )}
                                    </div>

                                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                        <h5 className="font-bold text-blue-800">3. ราคาต่อ 1 คำถาม (แชท)</h5>
                                        <div className="flex items-center gap-2 my-2"><input type="checkbox" checked={formData.enableQuickQuestion} onChange={e => setFormData(p => ({ ...p, enableQuickQuestion: e.target.checked }))} disabled={!isEditing} /> เปิดรับคำถามแชท</div>
                                        {formData.enableQuickQuestion && (
                                            <div><label className="block text-xs font-bold">ราคา</label><input type="number" name="quickQuestionPrice" value={formData.quickQuestionPrice} onChange={handleChange} disabled={!isEditing} className="w-full p-2 border rounded" /></div>
                                        )}
                                    </div>

                                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                                        <h5 className="font-bold text-green-800">4. อื่นๆ (ฤกษ์, ลายมือ, ฯลฯ)</h5>
                                        <div className="flex items-center gap-2 mt-2"><input type="checkbox" id="enableOtherService" checked={formData.enableOtherService} onChange={e => setFormData(p => ({ ...p, enableOtherService: e.target.checked }))} disabled={!isEditing} /> <label htmlFor="enableOtherService" className="cursor-pointer">เปิดบริการอื่นๆ</label></div>
                                        <p className="text-[11px] text-green-700 mt-1 mb-3 leading-relaxed">
                                            โดยระบบจะดึงความเชี่ยวชาญที่คุณเลือกติ๊กไว้ เพื่อให้ลูกดวงเลือกใช้บริการได้ครั้งล่ะ 1 รูปแบบ โดยคุณสามารถระบุรายละเอียดอื่นๆ เช่น ขั้นตอน เงื่อนไข เวลา กติกา เพิ่มเติมไว้ในหน้ากติกาดูดวงได้
                                        </p>
                                        {formData.enableOtherService && (
                                            <div className="mt-2 space-y-3">
                                                <div className="bg-white p-3 rounded-lg border border-green-200">
                                                    <p className="text-[11px] font-bold text-green-700 mb-2 uppercase">ระบุราคาแยกตามความเชี่ยวชาญ (เครดิต)</p>
                                                    <div className="space-y-2">
                                                        {formData.specialties.map(specName => {
                                                            const specPrice = formData.otherServicePrices?.find(p => p.specialty === specName)?.price || '';
                                                            return (
                                                                <div key={specName} className="flex items-center justify-between gap-2 p-2 bg-gray-50 rounded border border-gray-100">
                                                                    <span className="text-xs font-medium text-gray-700">{specName}</span>
                                                                    <div className="flex items-center gap-1">
                                                                        <input
                                                                            type="number"
                                                                            placeholder="ราคา"
                                                                            value={specPrice}
                                                                            onChange={(e) => {
                                                                                const price = e.target.value;
                                                                                setFormData(prev => {
                                                                                    const prices = [...(prev.otherServicePrices || [])];
                                                                                    const idx = prices.findIndex(p => p.specialty === specName);
                                                                                    if (idx >= 0) {
                                                                                        prices[idx] = { ...prices[idx], price: parseFloat(price) || 0 };
                                                                                    } else {
                                                                                        prices.push({ specialty: specName, price: parseFloat(price) || 0 });
                                                                                    }
                                                                                    return { ...prev, otherServicePrices: prices };
                                                                                });
                                                                            }}
                                                                            disabled={!isEditing}
                                                                            className="w-20 p-1 text-xs border rounded focus:ring-1 focus:ring-green-500 outline-none"
                                                                        />
                                                                        <span className="text-[10px] text-gray-400">เครดิต</span>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div><label className="block text-sm font-bold mb-1">กติกาการดูดวง</label><textarea name="fortuneTellingRules" value={formData.fortuneTellingRules} onChange={handleChange} disabled={!isEditing} rows={3} className="w-full p-2 border rounded" placeholder="เช่น แจ้งวันเกิดก่อนเริ่ม..." /></div>

                                {isEditing && (
                                    <div className="flex gap-2 pt-4">
                                        <button type="submit" disabled={isSaving} className="flex-1 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-bold">บันทึก</button>
                                        <button type="button" onClick={handleCancel} className="px-6 py-2 border rounded-lg">ยกเลิก</button>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdvisorProfilePage;
