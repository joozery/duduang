import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    User,
    Mail,
    Phone,
    MapPin,
    FileText,
    DollarSign,
    Star,
    Upload,
    CheckCircle,
    Sparkles,
    Award,
    Calendar,
    Clock,
    ArrowLeft,
    Lock,
    Eye,
    EyeOff,
    Loader2,
    Video,
    Coins
} from 'lucide-react';
import Swal from 'sweetalert2';
import axiosInstance from '../services/axios';

export const AdvisorRegistrationPage = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);

    const [formData, setFormData] = useState({
        fullName: '',
        displayName: '',
        email: '',
        phone: '',
        lineId: '',
        password: '',
        confirmPassword: '',
        address: '',
        province: '',
        district: '',
        specialties: [],
        experience: '',
        description: '',
        enableVideoCall: false,
        enablePhoneCall: false,
        videoPrice: '',
        phonePrice: '',
        sessionDuration: '30',
        enableTrial: false,
        trialPrice: '',
        enableQuickQuestion: false,
        quickQuestionPrice: '',
        enableOtherService: false,
        otherServicePrice: '',
        otherServicePrices: [], // Array of { specialty: string, price: number }
        fortuneTellingRules: '',
        profileImage: null,
        coverImage: null,
        certificate: null,
        idCard: null,
        selfieWithIdCard: null
    });

    const [specialtyCategories, setSpecialtyCategories] = useState([]);

    useEffect(() => {
        const fetchSpecialties = async () => {
            try {
                const res = await axiosInstance.get('/specialties');
                if (res.data.success) {
                    const grouped = res.data.data.reduce((acc, curr) => {
                        const category = curr.category || 'อื่นๆ';
                        if (!acc[category]) acc[category] = [];
                        acc[category].push(curr);
                        return acc;
                    }, {});

                    const formatted = Object.entries(grouped).map(([name, items]) => ({
                        id: name,
                        name: name,
                        items: items.map(item => ({ id: item.name, name: item.name }))
                    }));
                    setSpecialtyCategories(formatted);
                }
            } catch (error) {
                console.error(error);
            }
        };
        fetchSpecialties();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSpecialtyToggle = (id) => {
        setFormData(prev => ({
            ...prev,
            specialties: prev.specialties.includes(id) ? prev.specialties.filter(s => s !== id) : [...prev.specialties, id]
        }));
    };

    const handleFileChange = (e, field) => {
        const file = e.target.files[0];
        if (file) setFormData(prev => ({ ...prev, [field]: file }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!acceptedTerms) return;
        setIsSubmitting(true);
        try {
            const fd = new FormData();
            Object.entries(formData).forEach(([key, val]) => {
                if (key === 'specialties' || key === 'otherServicePrices') fd.append(key, JSON.stringify(val));
                else if (val instanceof File) fd.append(key, val);
                else if (val !== null) fd.append(key, val);
            });
            fd.append('contactMethods', JSON.stringify({
                chat: true,
                phone: formData.enablePhoneCall,
                video: formData.enableVideoCall
            }));

            const res = await axiosInstance.post('/advisors', fd, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.success) {
                Swal.fire({ icon: 'success', title: 'สมัครสำเร็จ!', text: 'เราจะติดต่อกลับภายใน 3-5 วัน' }).then(() => navigate('/'));
            }
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'ผิดพลาด', text: error.response?.data?.message || 'สมัครไม่สำเร็จ' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                <button onClick={() => navigate('/')} className="flex items-center gap-2 mb-6"><ArrowLeft className="w-5 h-5" /> กลับหน้าแรก</button>

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold">สมัครเป็นนักพยากรณ์</h1>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Photos */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-4"><Upload className="w-5 h-5" /> รูปโปรไฟล์และรูปปก</h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            {/* Custom File Input Component */}
                            <div className="border-2 border-dashed border-gray-300 hover:border-purple-500 transition-colors rounded-xl p-6 text-center cursor-pointer relative group bg-gray-50 hover:bg-purple-50">
                                <input
                                    type="file"
                                    onChange={e => handleFileChange(e, 'profileImage')}
                                    accept="image/*"
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className="flex flex-col items-center">
                                    {formData.profileImage ? (
                                        <div className="relative w-full">
                                            <div className="flex items-center justify-center gap-2 text-green-600 font-medium bg-green-50 py-2 px-4 rounded-full mx-auto w-fit">
                                                <CheckCircle className="w-5 h-5" />
                                                <span className="truncate max-w-[150px]">{formData.profileImage.name}</span>
                                            </div>
                                            <p className="text-xs text-gray-400 mt-2">คลิกเพื่อเปลี่ยนรูป</p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                                <Upload className="w-6 h-6" />
                                            </div>
                                            <p className="text-sm font-semibold text-gray-700">อัปโหลดรูปโปรไฟล์</p>
                                            <p className="text-xs text-gray-400 mt-1">รองรับ JPG, PNG (สูงสุด 5MB)</p>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-2 text-gray-700">รูปปก <span className="text-red-500">*</span></label>
                                <div className="border-2 border-dashed border-gray-300 hover:border-purple-500 transition-colors rounded-xl p-6 text-center cursor-pointer relative group bg-gray-50 hover:bg-purple-50">
                                    <input
                                        type="file"
                                        onChange={e => handleFileChange(e, 'coverImage')}
                                        accept="image/*"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className="flex flex-col items-center">
                                        {formData.coverImage ? (
                                            <div className="relative w-full">
                                                <div className="flex items-center justify-center gap-2 text-green-600 font-medium bg-green-50 py-2 px-4 rounded-full mx-auto w-fit">
                                                    <CheckCircle className="w-5 h-5" />
                                                    <span className="truncate max-w-[150px]">{formData.coverImage.name}</span>
                                                </div>
                                                <p className="text-xs text-gray-400 mt-2">คลิกเพื่อเปลี่ยนรูป</p>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                                    <Upload className="w-6 h-6" />
                                                </div>
                                                <p className="text-sm font-semibold text-gray-700">อัปโหลดรูปปก</p>
                                                <p className="text-xs text-gray-400 mt-1">แนะนำขนาด 1200x400px</p>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Basic Info */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-gray-800"><User className="w-6 h-6 text-purple-600" /> ข้อมูลส่วนตัว</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ-นามสกุล <span className="text-red-500">*</span></label>
                                <input name="fullName" placeholder="ชื่อ-นามสกุลจริง" onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อที่ใช้ในระบบ (ฉายา) <span className="text-red-500">*</span></label>
                                <input name="displayName" placeholder="เช่น แม่หมอ..." onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล <span className="text-red-500">*</span> <span className="text-gray-500 font-normal text-xs">( ใช้สำหรับการเข้าสู่ระบบ และการแจ้งเตือน งาน)</span></label>
                                <input name="email" type="email" placeholder="example@email.com" onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">เบอร์โทรศัพท์ <span className="text-red-500">*</span></label>
                                <input name="phone" placeholder="08x-xxx-xxxx" onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">ID Line</label>
                                <input name="lineId" placeholder="กรอก ID Line (ถ้ามี)" onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">รหัสผ่าน <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="รหัสผ่านอย่างน้อย 6 ตัวอักษร"
                                        onChange={handleInputChange}
                                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all pr-10"
                                        required
                                    />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">ยืนยันรหัสผ่าน <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <input
                                        name="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="กรอกรหัสผ่านอีกครั้ง"
                                        onChange={handleInputChange}
                                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all pr-10"
                                        required
                                    />
                                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Specialties */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-gray-800"><Star className="w-6 h-6 text-yellow-500" /> ความเชี่ยวชาญ (สามารถแก้ไขภายหลังได้)</h2>
                        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 max-h-80 overflow-y-auto custom-scrollbar">
                            {specialtyCategories.map(cat => (
                                <div key={cat.id} className="mb-6 last:mb-0">
                                    <p className="text-sm font-bold text-purple-700 uppercase mb-3 flex items-center gap-2">
                                        <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                                        {cat.name}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {cat.items.map(item => (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => handleSpecialtyToggle(item.id)}
                                                className={`px-3 py-1.5 text-sm rounded-lg border transition-all ${formData.specialties.includes(item.id)
                                                    ? 'bg-purple-600 text-white border-purple-600 shadow-md transform scale-105'
                                                    : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300 hover:bg-purple-50'
                                                    }`}
                                            >
                                                {item.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-6">
                            <label className="block text-sm font-medium text-gray-700 mb-1">ประสบการณ์ (ปี) <span className="text-red-500">*</span></label>
                            <input name="experience" type="number" onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none" required />
                        </div>
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">แนะนำตัวเอง <span className="text-red-500">*</span></label>
                            <textarea
                                name="description"
                                onChange={handleInputChange}
                                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                                rows={4}
                                placeholder="เล่าประสบการณ์ สไตล์การดูดวง หรือจุดเด่นของคุณ..."
                                required
                            />
                        </div>
                    </div>

                    {/* Pricing - Keeping consistent styling */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-gray-800"><DollarSign className="w-6 h-6 text-green-600" /> ตั้งค่าบริการ (สามารถแก้ไขภายหลังได้)</h2>

                        <div className="p-4 bg-purple-50 rounded-xl border border-purple-100 mb-4">
                            <h3 className="font-bold text-purple-800 mb-2">1. โทรเสียง/วิดีโอคอล</h3>
                            <div className="flex gap-4 my-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={formData.enableVideoCall} onChange={e => setFormData(p => ({ ...p, enableVideoCall: e.target.checked }))} className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500" />
                                    <span>วิดีโอ</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={formData.enablePhoneCall} onChange={e => setFormData(p => ({ ...p, enablePhoneCall: e.target.checked }))} className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500" />
                                    <span>โทรศัพท์</span>
                                </label>
                            </div>
                            {(formData.enableVideoCall || formData.enablePhoneCall) && (
                                <div className="space-y-3 mt-3 animate-in fade-in slide-in-from-top-2">
                                    <div className="grid grid-cols-2 gap-3">
                                        {formData.enableVideoCall && (
                                            <div>
                                                <label className="text-xs text-gray-600 mb-1 block">ราคาวิดีโอ (เครดิต)</label>
                                                <input name="videoPrice" type="number" placeholder="เช่น 50" onChange={handleInputChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" />
                                            </div>
                                        )}
                                        {formData.enablePhoneCall && (
                                            <div>
                                                <label className="text-xs text-gray-600 mb-1 block">ราคาโทรศัพท์ (เครดิต)</label>
                                                <input name="phonePrice" type="number" placeholder="เช่น 40" onChange={handleInputChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-600 mb-1 block">ระยะเวลาต่อรอบ (นาที)</label>
                                        <input name="sessionDuration" type="number" defaultValue="30" placeholder="เช่น 30" onChange={handleInputChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none" />
                                        <p className="text-xs text-gray-400 mt-1">แนะนำ 30-60 นาที</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-4 bg-orange-50 rounded-xl border border-orange-100 mb-4">
                            <h3 className="font-bold text-orange-800 mb-2">2. ทดลองดูสด/โทรเสียง (10 นาที)</h3>
                            <label className="flex items-center gap-2 cursor-pointer my-2">
                                <input type="checkbox" checked={formData.enableTrial} onChange={e => setFormData(p => ({ ...p, enableTrial: e.target.checked }))} className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500" />
                                <span>เปิดให้ทดลองดูสด/โทรเสียง</span>
                            </label>
                            {formData.enableTrial && (
                                <div className="mt-2 animate-in fade-in slide-in-from-top-2">
                                    <label className="text-xs text-gray-600 mb-1 block">ราคา (เครดิต)</label>
                                    <input name="trialPrice" type="number" placeholder="เช่น 20" onChange={handleInputChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
                                </div>
                            )}
                        </div>

                        <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 mb-4">
                            <h3 className="font-bold text-blue-800 mb-2">3. ดูดวง 1 คำถาม (แชท)</h3>
                            <label className="flex items-center gap-2 cursor-pointer my-2">
                                <input type="checkbox" checked={formData.enableQuickQuestion} onChange={e => setFormData(p => ({ ...p, enableQuickQuestion: e.target.checked }))} className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
                                <span>เปิดรับคำถามด่วน</span>
                            </label>
                            {formData.enableQuickQuestion && (
                                <div className="mt-2 animate-in fade-in slide-in-from-top-2">
                                    <label className="text-xs text-gray-600 mb-1 block">ราคาต่อคำถาม (เครดิต)</label>
                                    <input name="quickQuestionPrice" type="number" placeholder="เช่น 10" onChange={handleInputChange} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                            )}
                        </div>

                        <div className="p-4 bg-green-50 rounded-xl border border-green-100 mb-4">
                            <h3 className="font-bold text-green-800 mb-2">4. อื่นๆ (ฤกษ์, เลขศาสตร์ ฯลฯ)</h3>
                            <label className="flex items-center gap-2 cursor-pointer my-2">
                                <input type="checkbox" checked={formData.enableOtherService} onChange={e => setFormData(p => ({ ...p, enableOtherService: e.target.checked }))} className="w-4 h-4 text-green-600 rounded focus:ring-green-500" />
                                <span>เปิดบริการอื่นๆ</span>
                            </label>
                            <p className="text-xs text-gray-500 mt-1 mb-2 ml-6 leading-relaxed">
                                โดยระบบจะดึงความเชี่ยวชาญที่คุณเลือกติ๊กไว้ เพื่อให้ลูกดวงเลือกใช้บริการได้ครั้งล่ะ 1 รูปแบบ โดยคุณสามารถระบุรายละเอียดอื่นๆ เช่น ขั้นตอน เงื่อนไข เวลา กติกา เพิ่มเติมไว้ในหน้ากติกาดูดวงได้
                            </p>
                            {formData.enableOtherService && (
                                <div className="mt-2 animate-in fade-in slide-in-from-top-2 space-y-3">
                                    <div className="bg-white p-3 rounded-lg border border-green-200">
                                        <p className="text-xs font-bold text-green-700 mb-3">ระบุราคาแยกตามความเชี่ยวชาญ (เครดิต)</p>
                                        <div className="space-y-4">
                                            {formData.specialties.length > 0 ? (
                                                formData.specialties.map(specName => (
                                                    <div key={specName} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 bg-gray-50 rounded-lg border border-gray-100">
                                                        <span className="text-sm font-medium text-gray-700">{specName}</span>
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="number"
                                                                placeholder="ราคา"
                                                                value={formData.otherServicePrices?.find(p => p.specialty === specName)?.price || ''}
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
                                                                className="w-24 p-1.5 text-sm border rounded focus:ring-1 focus:ring-green-500 outline-none"
                                                            />
                                                            <span className="text-xs text-gray-400">เครดิต</span>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-xs text-gray-400 italic text-center py-2">กรุณาเลือกความเชี่ยวชาญด้านบนก่อน</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">กติกาการดูดวงของคุณ</label>
                            <textarea name="fortuneTellingRules" placeholder="เช่น ห้ามถามเรื่องความตาย, ต้องบอกวันเดือนปีเกิด..." onChange={handleInputChange} className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none" rows={3} />
                        </div>
                    </div>

                    {/* Docs */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-gray-800"><FileText className="w-6 h-6 text-blue-600" /> เอกสารยืนยันตัวตน (ผู้สมัครต้องมีอายุ 20 ปีขึ้นไป)</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold mb-2 text-gray-700">รูปถ่ายบัตรประชาชน เฉพาะด้านหน้า (ผู้สมัครต้องมีอายุ 20 ปีขึ้นไป) <span className="text-red-500">*</span></label>
                                <div className="border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors rounded-xl p-6 text-center cursor-pointer relative group bg-gray-50 hover:bg-blue-50">
                                    <input
                                        type="file"
                                        onChange={e => handleFileChange(e, 'idCard')}
                                        accept="image/*"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className="flex flex-col items-center">
                                        {formData.idCard ? (
                                            <div className="flex items-center gap-2 text-green-600 font-medium bg-green-50 py-2 px-3 rounded-lg">
                                                <CheckCircle className="w-4 h-4" />
                                                <span className="truncate max-w-[120px] text-sm">{formData.idCard.name}</span>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                                                    <Upload className="w-5 h-5" />
                                                </div>
                                                <span className="text-sm font-medium text-gray-600">อัปโหลดบัตรประชาชน</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-2 text-gray-700">รูปถ่ายคู่กับบัตรประชาชน (Selfie) <span className="text-red-500">*</span></label>
                                <div className="border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors rounded-xl p-6 text-center cursor-pointer relative group bg-gray-50 hover:bg-blue-50">
                                    <input
                                        type="file"
                                        onChange={e => handleFileChange(e, 'selfieWithIdCard')}
                                        accept="image/*"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className="flex flex-col items-center">
                                        {formData.selfieWithIdCard ? (
                                            <div className="flex items-center gap-2 text-green-600 font-medium bg-green-50 py-2 px-3 rounded-lg">
                                                <CheckCircle className="w-4 h-4" />
                                                <span className="truncate max-w-[120px] text-sm">{formData.selfieWithIdCard.name}</span>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                                                    <Upload className="w-5 h-5" />
                                                </div>
                                                <span className="text-sm font-medium text-gray-600">อัปโหลดรูปคู่บัตร</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-4 bg-yellow-50 p-3 rounded-lg border border-yellow-100">
                            <span className="text-red-500">*</span> ข้อมูลเอกสารของคุณจะถูกเก็บเป็นความลับและใช้เพื่อการยืนยันตัวตนเท่านั้น
                        </p>
                    </div>

                    {/* Submit Section */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
                            <div className="relative flex items-center mt-0.5">
                                <input
                                    type="checkbox"
                                    checked={acceptedTerms}
                                    onChange={e => setAcceptedTerms(e.target.checked)}
                                    className="w-5 h-5 border-gray-300 rounded text-purple-600 focus:ring-purple-500"
                                />
                            </div>
                            <div className="flex-1">
                                <span className="text-gray-800 font-medium select-none">ฉันยอมรับ </span>
                                <a href="/terms" target="_blank" className="text-purple-600 font-bold hover:underline relative z-20" onClick={(e) => e.stopPropagation()}>ข้อกำหนดและเงื่อนไข</a>
                                <span className="text-gray-800 font-medium select-none"> และ </span>
                                <a href="/privacy" target="_blank" className="text-purple-600 font-bold hover:underline relative z-20" onClick={(e) => e.stopPropagation()}>นโยบายความเป็นส่วนตัว</a>
                                <p className="text-xs text-gray-500 mt-1">
                                    การสมัครสมาชิกหมายความว่าคุณตกลงที่จะปฏิบัติตามกฎระเบียบของแพลตฟอร์ม ดูดวง24.com
                                </p>
                            </div>
                        </label>
                        <div className="flex gap-4 mt-6">
                            <button type="button" onClick={() => navigate('/')} className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-colors">ยกเลิก</button>
                            <button type="submit" disabled={isSubmitting || !acceptedTerms} className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:transform-none disabled:shadow-none">
                                {isSubmitting ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="w-5 h-5 animate-spin" /> กำลังส่งข้อมูล...
                                    </span>
                                ) : (
                                    'สมัครเป็นนักพยากรณ์'
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdvisorRegistrationPage;
