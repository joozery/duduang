import React, { useState } from 'react';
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
    EyeOff
} from 'lucide-react';
import Swal from 'sweetalert2';

export const AdvisorRegistrationPage = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [formData, setFormData] = useState({
        // ข้อมูลส่วนตัว
        fullName: '',
        displayName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',

        // ข้อมูลที่อยู่
        address: '',
        province: '',
        district: '',

        // ข้อมูลความเชี่ยวชาญ
        specialties: [],
        experience: '',
        description: '',

        // ราคาและเวลา
        pricePerSession: '',
        sessionDuration: '30',
        availability: {
            monday: false,
            tuesday: false,
            wednesday: false,
            thursday: false,
            friday: false,
            saturday: false,
            sunday: false
        },

        // เอกสาร
        profileImage: null,
        certificate: null,
        idCard: null
    });

    // ความเชี่ยวชาญแบบใหม่
    const specialtyCategories = [
        {
            id: 'astrology',
            name: 'โหราศาสตร์',
            items: [
                { id: 'thai-astrology', name: 'โหราศาสตร์ไทย' },
                { id: 'chinese-astrology', name: 'โหราศาสตร์จีน (ดวงจีน)' },
                { id: 'western-astrology', name: 'โหราศาสตร์ตะวันตก' },
                { id: 'uranian-astrology', name: 'ยูเรเนียน' },
                { id: 'indian-astrology', name: 'โหราศาสตร์อินเดีย' },
                { id: 'burmese-astrology', name: 'โหราศาสตร์พม่า' }
            ]
        },
        {
            id: 'cards',
            name: 'ไพ่ & เครื่องมือทำนาย',
            items: [
                { id: 'tarot', name: 'ไพ่ทาโรต์' },
                { id: 'oracle', name: 'ไพ่โอราเคิล' },
                { id: 'lenormand', name: 'ไพ่ Lenormand' },
                { id: 'gypsy-cards', name: 'ไพ่ยิปซี' },
                { id: 'i-ching', name: 'อี้จิง' },
                { id: 'runes', name: 'รูน' },
                { id: 'promyan-cards', name: 'ไพ่พรหมญาณ' },
                { id: 'thai-cards', name: 'ไพ่ไทย' },
                { id: 'pok-cards', name: 'ไพ่ป๊อก' }
            ]
        },
        {
            id: 'face-palm',
            name: 'โหงวเฮ้ง & ลายมือ',
            items: [
                { id: 'face-reading', name: 'โหงวเฮ้ง' },
                { id: 'palm-reading', name: 'ลายมือ' }
            ]
        },
        {
            id: 'psychic',
            name: 'พลังจิต / จิตสัมผัส',
            items: [
                { id: 'clairvoyance', name: 'ญาณทิพย์ / จิตสัมผัส' },
                { id: 'spirit-communication', name: 'การสื่อสารเทพ / สิ่งศักดิ์สิทธิ์' }
            ]
        },
        {
            id: 'feng-shui',
            name: 'ฮวงจุ้ย & ภูมิพลัง',
            items: [
                { id: 'home-feng-shui', name: 'ฮวงจุ้ยบ้าน / ที่อยู่อาศัย' },
                { id: 'business-feng-shui', name: 'ฮวงจุ้ยร้านค้า / ธุรกิจ' },
                { id: 'land-feng-shui', name: 'ฮวงจุ้ยที่ดิน / ทำเล' }
            ]
        },
        {
            id: 'numerology',
            name: 'เลขศาสตร์ & สัญลักษณ์',
            items: [
                { id: 'name-analysis', name: 'วิเคราะห์ชื่อ' },
                { id: 'personal-naming', name: 'ตั้งชื่อบุคคล' },
                { id: 'business-naming', name: 'ตั้งชื่อบริษัท / แบรนด์ / โลโก้' },
                { id: 'phone-number', name: 'เบอร์โทรศัพท์' },
                { id: 'license-plate', name: 'ทะเบียนรถ' },
                { id: 'house-number', name: 'บ้าน / ห้อง / เลขที่' }
            ]
        },
        {
            id: 'auspicious',
            name: 'ฤกษ์ & มงคล',
            items: [
                { id: 'wedding-date', name: 'ฤกษ์แต่งงาน' },
                { id: 'housewarming-date', name: 'ฤกษ์ขึ้นบ้านใหม่' },
                { id: 'car-date', name: 'ฤกษ์ออกรถ' },
                { id: 'business-opening-date', name: 'ฤกษ์เปิดกิจการ / เซ็นสัญญา' }
            ]
        },
        {
            id: 'rituals',
            name: 'พิธีกรรม & ความเชื่อไทย',
            items: [
                { id: 'remedy', name: 'แก้เคล็ด' },
                { id: 'fortune-enhancement', name: 'เสริมดวง' },
                { id: 'vow-fulfillment', name: 'บน–แก้บน' }
            ]
        }
    ];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSpecialtyToggle = (specialtyId) => {
        setFormData(prev => ({
            ...prev,
            specialties: prev.specialties.includes(specialtyId)
                ? prev.specialties.filter(s => s !== specialtyId)
                : [...prev.specialties, specialtyId]
        }));
    };

    const handleAvailabilityToggle = (day) => {
        setFormData(prev => ({
            ...prev,
            availability: {
                ...prev.availability,
                [day]: !prev.availability[day]
            }
        }));
    };

    const handleFileChange = (e, fieldName) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({
                ...prev,
                [fieldName]: file
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.fullName || !formData.email) {
            Swal.fire({
                icon: 'error',
                title: 'กรุณากรอกข้อมูลให้ครบถ้วน',
                text: 'กรุณากรอกข้อมูลส่วนตัวให้ครบถ้วน',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        if (!formData.password || formData.password.length < 6) {
            Swal.fire({
                icon: 'error',
                title: 'รหัสผ่านไม่ถูกต้อง',
                text: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            Swal.fire({
                icon: 'error',
                title: 'รหัสผ่านไม่ตรงกัน',
                text: 'กรุณายืนยันรหัสผ่านให้ตรงกัน',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        if (formData.specialties.length === 0) {
            Swal.fire({
                icon: 'error',
                title: 'กรุณาเลือกความเชี่ยวชาญ',
                text: 'กรุณาเลือกความเชี่ยวชาญอย่างน้อย 1 รายการ',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        if (!formData.profileImage) {
            Swal.fire({
                icon: 'error',
                title: 'กรุณาอัปโหลดรูปโปรไฟล์',
                text: 'กรุณาอัปโหลดรูปโปรไฟล์เพื่อยืนยันตัวตน',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        if (!formData.idCard) {
            Swal.fire({
                icon: 'error',
                title: 'กรุณาอัปโหลดบัตรประชาชน',
                text: 'กรุณาอัปโหลดรูปบัตรประชาชนเพื่อยืนยันตัวตน',
                confirmButtonColor: '#9333ea'
            });
            return;
        }

        // Show success message
        Swal.fire({
            icon: 'success',
            title: 'ส่งใบสมัครสำเร็จ!',
            html: `
                <p>ขอบคุณที่สมัครเป็นนักพยากรณ์กับเรา</p>
                <p class="text-sm text-gray-600 mt-2">เราจะตรวจสอบข้อมูลและติดต่อกลับภายใน 3-5 วันทำการ</p>
            `,
            confirmButtonColor: '#9333ea'
        }).then(() => {
            navigate('/');
        });
    };

    const dayNames = {
        monday: 'จันทร์',
        tuesday: 'อังคาร',
        wednesday: 'พุธ',
        thursday: 'พฤหัสบดี',
        friday: 'ศุกร์',
        saturday: 'เสาร์',
        sunday: 'อาทิตย์'
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                {/* Back Button */}
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition-colors mb-6"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span className="font-medium">กลับหน้าแรก</span>
                </button>

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full mb-4">
                        <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">สมัครเป็นนักพยากรณ์</h1>
                    <p className="text-gray-600">กรอกข้อมูลเพื่อเริ่มต้นการเป็นนักพยากรณ์มืออาชีพกับเรา</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* ข้อมูลส่วนตัว */}
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                <User className="w-5 h-5 text-purple-600" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">ข้อมูลส่วนตัว</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    ชื่อ-นามสกุล <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="นายสมชาย ใจดี"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    ชื่อที่ใช้แสดง <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="displayName"
                                    value={formData.displayName}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="อาจารย์สมชาย"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    อีเมล <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="example@email.com"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    เบอร์โทรศัพท์
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="0812345678"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    รหัสผ่าน <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2.5 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="อย่างน้อย 6 ตัวอักษร"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    ยืนยันรหัสผ่าน <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2.5 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="ยืนยันรหัสผ่าน"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* ความเชี่ยวชาญ */}
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                <Star className="w-5 h-5 text-purple-600" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">ความเชี่ยวชาญ</h2>
                        </div>

                        <div className="space-y-6">
                            {specialtyCategories.map((category) => (
                                <div key={category.id} className="border border-gray-200 rounded-lg p-4">
                                    <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                        <Award className="w-5 h-5 text-purple-600" />
                                        {category.name}
                                    </h3>
                                    <div className="grid md:grid-cols-2 gap-2">
                                        {category.items.map((item) => (
                                            <label
                                                key={item.id}
                                                className="flex items-center gap-2 p-2 rounded-lg hover:bg-purple-50 cursor-pointer transition-colors"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={formData.specialties.includes(item.id)}
                                                    onChange={() => handleSpecialtyToggle(item.id)}
                                                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                                />
                                                <span className="text-sm text-gray-700">{item.name}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                ประสบการณ์ (ปี) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="experience"
                                value={formData.experience}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="5"
                                min="0"
                                required
                            />
                        </div>

                        <div className="mt-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                คำอธิบายเกี่ยวกับตัวคุณ <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows="4"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="บอกเล่าเกี่ยวกับตัวคุณ ความเชี่ยวชาญ และประสบการณ์..."
                                required
                            />
                        </div>
                    </div>

                    {/* ราคาและเวลา */}
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                <DollarSign className="w-5 h-5 text-purple-600" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">ราคาและเวลา</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    ราคาต่อครั้ง (บาท) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="pricePerSession"
                                    value={formData.pricePerSession}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    placeholder="299"
                                    min="0"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    ระยะเวลาต่อครั้ง (นาที)
                                </label>
                                <select
                                    name="sessionDuration"
                                    value={formData.sessionDuration}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                >
                                    <option value="15">15 นาที</option>
                                    <option value="30">30 นาที</option>
                                    <option value="45">45 นาที</option>
                                    <option value="60">60 นาที</option>
                                    <option value="90">90 นาที</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                                วันที่ให้บริการ
                            </label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                {Object.keys(formData.availability).map((day) => (
                                    <label
                                        key={day}
                                        className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${formData.availability[day]
                                            ? 'border-purple-600 bg-purple-50 text-purple-700'
                                            : 'border-gray-300 hover:border-purple-300'
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={formData.availability[day]}
                                            onChange={() => handleAvailabilityToggle(day)}
                                            className="hidden"
                                        />
                                        <span className="text-sm font-semibold">{dayNames[day]}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* อัปโหลดเอกสาร */}
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                <Upload className="w-5 h-5 text-purple-600" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">อัปโหลดเอกสาร</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Profile Image */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                    รูปโปรไฟล์ <span className="text-red-500">*</span>
                                </label>
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-500 transition-colors">
                                    {formData.profileImage ? (
                                        <div className="space-y-3">
                                            <img
                                                src={URL.createObjectURL(formData.profileImage)}
                                                alt="Profile Preview"
                                                className="w-32 h-32 object-cover rounded-full mx-auto border-4 border-purple-200"
                                            />
                                            <p className="text-sm text-gray-600">{formData.profileImage.name}</p>
                                            <button
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, profileImage: null }))}
                                                className="text-sm text-red-600 hover:text-red-700 font-semibold"
                                            >
                                                ลบรูป
                                            </button>
                                        </div>
                                    ) : (
                                        <div>
                                            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                            <p className="text-sm text-gray-600 mb-2">คลิกเพื่ออัปโหลดรูปโปรไฟล์</p>
                                            <p className="text-xs text-gray-500">PNG, JPG (สูงสุด 5MB)</p>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => handleFileChange(e, 'profileImage')}
                                                className="hidden"
                                                id="profileImage"
                                            />
                                            <label
                                                htmlFor="profileImage"
                                                className="mt-3 inline-block px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 cursor-pointer transition-colors"
                                            >
                                                เลือกรูป
                                            </label>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* ID Card */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-3">
                                    รูปบัตรประชาชน <span className="text-red-500">*</span>
                                </label>
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-500 transition-colors">
                                    {formData.idCard ? (
                                        <div className="space-y-3">
                                            <img
                                                src={URL.createObjectURL(formData.idCard)}
                                                alt="ID Card Preview"
                                                className="w-full h-32 object-contain mx-auto rounded-lg border border-gray-200"
                                            />
                                            <p className="text-sm text-gray-600">{formData.idCard.name}</p>
                                            <button
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, idCard: null }))}
                                                className="text-sm text-red-600 hover:text-red-700 font-semibold"
                                            >
                                                ลบรูป
                                            </button>
                                        </div>
                                    ) : (
                                        <div>
                                            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                            <p className="text-sm text-gray-600 mb-2">คลิกเพื่ออัปโหลดบัตรประชาชน</p>
                                            <p className="text-xs text-gray-500">PNG, JPG (สูงสุด 5MB)</p>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => handleFileChange(e, 'idCard')}
                                                className="hidden"
                                                id="idCard"
                                            />
                                            <label
                                                htmlFor="idCard"
                                                className="mt-3 inline-block px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 cursor-pointer transition-colors"
                                            >
                                                เลือกรูป
                                            </label>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex gap-2">
                                <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                <div className="text-sm text-blue-800">
                                    <p className="font-semibold mb-1">ข้อมูลของคุณจะถูกเก็บเป็นความลับ</p>
                                    <p className="text-xs">เอกสารที่อัปโหลดจะใช้สำหรับการยืนยันตัวตนเท่านั้น และจะไม่ถูกเปิดเผยต่อสาธารณะ</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => navigate('/')}
                            className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                        >
                            ยกเลิก
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center justify-center gap-2"
                        >
                            <CheckCircle className="w-5 h-5" />
                            ส่งใบสมัคร
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
