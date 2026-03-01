import React, { useState } from 'react';
import {
    Mail,
    Phone,
    Clock,
    Send,
    MessageSquare,
    Facebook,
    Instagram,
    Twitter,
    CheckCircle,
    ArrowRight
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import heroImage from '../assets/hero.jpg';

export const ContactPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const contactInfo = [
        {
            icon: Mail,
            title: 'อีเมล',
            details: ['doduang24@gmail.com'],
            color: 'text-purple-600',
            bg: 'bg-purple-50'
        },
        {
            icon: Clock,
            title: 'เวลาทำการ',
            details: ['จันทร์ - ศุกร์: 9:00 - 18:00', 'เสาร์ - อาทิตย์: 10:00 - 16:00'],
            color: 'text-green-600',
            bg: 'bg-green-50'
        }
    ];

    const socialMedia = [
        { icon: Facebook, name: 'Facebook', link: 'https://www.facebook.com/share/1FZLEQUXTB/?mibextid=wwXIfr', color: 'bg-[#1877F2]' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setSubmitted(true);
            setFormData({ name: '', email: '', phone: '', subject: '', message: '' });

            setTimeout(() => setSubmitted(false), 5000);
        }, 1500);
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Hero Section */}
            <section className="relative h-[400px] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src={heroImage}
                        alt="Contact Background"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 to-purple-900/80 mix-blend-multiply"></div>
                </div>

                <div className="container mx-auto px-4 relative z-10 text-center mb-10">
                    <div className="inline-flex items-center justify-center px-4 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white text-sm font-medium mb-6">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        ติดต่อเรา
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                        ให้เราดูแลคุณ
                    </h1>
                    <p className="text-lg text-white/80 max-w-2xl mx-auto leading-relaxed">
                        มีข้อสงสัยเกี่ยวกับบริการ หรือต้องการคำปรึกษาเพิ่มเติม? <br className="hidden md:block" />
                        ทีมงานผู้เชี่ยวชาญของเราพร้อมให้บริการคุณตลอด 24 ชั่วโมง
                    </p>
                </div>
            </section>

            {/* Content Section - Overlapping Card */}
            <div className="container mx-auto px-4 -mt-24 relative z-20 pb-20">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                    <div className="grid lg:grid-cols-3">

                        {/* Left: Contact Info & Map (Dark Side) */}
                        <div className="bg-slate-900 text-white p-10 lg:p-12">
                            <h3 className="text-2xl font-bold mb-8">ข้อมูลการติดต่อ</h3>

                            <div className="space-y-8 mb-10">
                                {contactInfo.map((info, index) => {
                                    const Icon = info.icon;
                                    return (
                                        <div key={index} className="flex gap-5">
                                            <div className="flex-shrink-0 w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
                                                <Icon className="w-6 h-6 text-purple-300" />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-lg text-white mb-1">{info.title}</h4>
                                                <div className="space-y-0.5">
                                                    {info.details.map((detail, idx) => (
                                                        <p key={idx} className="text-gray-400 text-sm leading-relaxed">{detail}</p>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Large Line Button */}
                            <a
                                href="https://lin.ee/gEIkV7Y"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-3 w-full py-4 bg-[#06C755] hover:bg-[#05b64d] text-white rounded-xl transition-all shadow-lg hover:shadow-[#06C755]/30 group mb-10"
                            >
                                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                                </svg>
                                <span className="text-lg font-bold">แอดไลน์ติดต่อเรา</span>
                            </a>

                            {/* Social Media */}
                            <div className="pt-10 border-t border-white/10">
                                <h4 className="font-semibold text-white mb-4">ติดตามข่าวสาร</h4>
                                <div className="flex gap-4">
                                    {socialMedia.map((social, index) => {
                                        const Icon = social.icon;
                                        return (
                                            <a
                                                key={index}
                                                href={social.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`flex items-center justify-center w-10 h-10 rounded-full text-white transition-transform hover:-translate-y-1 ${social.color}`}
                                            >
                                                <Icon className="w-5 h-5" />
                                            </a>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Right: Form (Light Side) */}
                        <div className="lg:col-span-2 p-10 lg:p-12">
                            <div className="mb-8">
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">ส่งข้อความถึงเรา</h3>
                                <p className="text-gray-500">กรอกข้อมูลในแบบฟอร์มด้านล่าง เราจะตอบกลับทางอีเมลภายใน 24 ชั่วโมง</p>
                            </div>

                            {submitted && (
                                <div className="mb-8 p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-3 animate-fade-in">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                        <CheckCircle className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-green-800 font-semibold">ส่งข้อความเรียบร้อยแล้ว!</p>
                                        <p className="text-green-600 text-sm">ขอบคุณที่ติดต่อเรา เจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุด</p>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <Input
                                        label="ชื่อ-นามสกุล"
                                        labelClassName="text-gray-700 font-medium"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        placeholder="ระบุชื่อของคุณ"
                                        className="h-12 bg-gray-50 border-gray-200 focus:bg-white transition-all"
                                    />
                                    <Input
                                        label="อีเมล"
                                        labelClassName="text-gray-700 font-medium"
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        placeholder="ระบุอีเมลของคุณ"
                                        className="h-12 bg-gray-50 border-gray-200 focus:bg-white transition-all"
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <Input
                                        label="เบอร์โทรศัพท์"
                                        labelClassName="text-gray-700 font-medium"
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="ระบุเบอร์โทรศัพท์"
                                        className="h-12 bg-gray-50 border-gray-200 focus:bg-white transition-all"
                                    />
                                    <Input
                                        label="หัวข้อเรื่อง"
                                        labelClassName="text-gray-700 font-medium"
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        required
                                        placeholder="ระบุเรื่องที่ต้องการติดต่อ"
                                        className="h-12 bg-gray-50 border-gray-200 focus:bg-white transition-all"
                                    />
                                </div>

                                <Textarea
                                    label="รายละเอียด"
                                    labelClassName="text-gray-700 font-medium"
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows={5}
                                    placeholder="พิมพ์ข้อความของคุณที่นี่..."
                                    className="bg-gray-50 border-gray-200 focus:bg-white transition-all resize-none"
                                />

                                <div className="flex justify-end pt-4">
                                    <Button
                                        type="submit"
                                        size="lg"
                                        className="bg-purple-600 hover:bg-purple-700 text-white min-w-[180px] h-12 shadow-lg hover:shadow-purple-500/30 transition-all text-base"
                                        isLoading={isSubmitting}
                                    >
                                        <Send className="w-5 h-5 mr-2" />
                                        {isSubmitting ? 'กำลังส่งข้อมูล...' : 'ส่งข้อความ'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
