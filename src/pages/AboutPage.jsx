import React from 'react';
import { Link } from 'react-router-dom';
import {
    Sparkles,
    Users,
    Award,
    Heart,
    Star,
    Shield,
    ArrowRight,
    CheckCircle,
    TrendingUp,
    Clock,
    Zap
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import heroImage from '../assets/hero.jpg';

import advisor1 from '../assets/advisor1.png';
import advisor2 from '../assets/advisor2.png';
import advisor3 from '../assets/advisor3.png';

export const AboutPage = () => {
    const features = [
        {
            icon: Shield,
            title: 'ความปลอดภัย',
            description: 'ระบบรักษาความปลอดภัยข้อมูลระดับสูง เข้ารหัสทุกการทำรายการ'
        },
        {
            icon: Users,
            title: 'หมอดูมืออาชีพ',
            description: 'คัดสรรหมอดูที่มีประสบการณ์และความเชี่ยวชาญในแต่ละสาขา'
        },
        {
            icon: Clock,
            title: 'บริการตลอด 24 ชั่วโมง',
            description: 'พร้อมให้บริการทุกเวลา ไม่ว่าจะเป็นเช้า สาย บ่าย หรือดึก'
        },
        {
            icon: Zap,
            title: 'รวดเร็วทันใจ',
            description: 'จองและชำระเงินง่าย รับคำปรึกษาทันที ไม่ต้องรอนาน'
        }
    ];

    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section with Professional Layout */}
            <section className="relative py-20 lg:py-28 overflow-hidden">
                {/* Background Deco */}
                <div className="absolute top-0 right-0 w-1/3 h-full bg-purple-50/50 skew-x-12 transform translate-x-1/2 z-0"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-50/50 rounded-full blur-3xl z-0"></div>

                <div className="container mx-auto px-4 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">

                        {/* Left: Professional Image Composition */}
                        <div className="relative order-2 lg:order-1">
                            <div className="relative h-[600px] w-full max-w-[500px] mx-auto">
                                {/* Main Image (Advisor 1) */}
                                <div className="absolute top-0 right-0 w-4/5 h-4/5 rounded-[2rem] overflow-hidden shadow-2xl z-10 animate-fade-in">
                                    <img
                                        src={advisor1}
                                        alt="Professional Advisor"
                                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                                </div>

                                {/* Secondary Image (Advisor 2) - Floating Bottom Left */}
                                <div className="absolute bottom-10 left-0 w-3/5 h-[45%] rounded-[1.5rem] overflow-hidden shadow-2xl border-4 border-white z-20 animate-fade-in-up delay-100">
                                    <img
                                        src={advisor2}
                                        alt="Happy Client"
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                {/* Floating Stat Card - Glassmorphism */}
                                <div className="absolute top-20 left-0 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50 z-30 animate-bounce-slow">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                            <Shield className="w-6 h-6 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 font-medium">การันตีความปลอดภัย</p>
                                            <p className="text-lg font-bold text-gray-900">100% Secure</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Floating Experience Card */}
                                <div className="absolute bottom-24 -right-6 bg-white p-5 rounded-2xl shadow-xl z-30 animate-fade-in-left delay-200 hidden md:block">
                                    <div className="flex flex-col items-center">
                                        <span className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
                                            10,000+
                                        </span>
                                        <span className="text-sm text-gray-500 font-medium">ผู้ใช้งานที่ไว้วางใจ</span>
                                        <div className="flex -space-x-2 mt-3">
                                            <img src={advisor3} className="w-8 h-8 rounded-full border-2 border-white" alt="User" />
                                            <img src={advisor1} className="w-8 h-8 rounded-full border-2 border-white" alt="User" />
                                            <img src={advisor2} className="w-8 h-8 rounded-full border-2 border-white" alt="User" />
                                            <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs text-gray-500 font-bold">+9k</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Decor Dots */}
                                <div className="absolute -top-4 -left-4 grid grid-cols-3 gap-2 opacity-20">
                                    {[...Array(9)].map((_, i) => (
                                        <div key={i} className="w-2 h-2 rounded-full bg-purple-600"></div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right: Content */}
                        <div className="order-1 lg:order-2">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 border border-purple-100 text-purple-700 rounded-full text-sm font-semibold mb-8">
                                <Sparkles className="w-4 h-4" />
                                <span>ผู้นำด้านโหราศาสตร์ออนไลน์</span>
                            </div>

                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight tracking-tight">
                                ไขความลับแห่งชะตา<br />
                                ด้วย<span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">มืออาชีพตัวจริง</span>
                            </h1>

                            <p className="text-lg text-gray-600 mb-10 leading-relaxed max-w-lg">
                                แพลตฟอร์มที่รวบรวมศาสตร์การพยากรณ์ชั้นครู ผสานกับเทคโนโลยีทันสมัย
                                เพื่อให้คุณเข้าถึงคำทำนายที่แม่นยำ ได้ทุกที่ ทุกเวลา
                            </p>

                            <div className="space-y-6 mb-10">
                                {[
                                    { title: 'ผู้เชี่ยวชาญตัวจริง', desc: 'คัดกรองหมอดูที่มีประสบการณ์สูงเท่านั้น', icon: CheckCircle, color: 'text-purple-600', bg: 'bg-purple-100' },
                                    { title: 'ความเป็นส่วนตัวสูงสุด', desc: 'ข้อมูลการสนทนาของคุณถูกเก็บเป็นความลับ', icon: Shield, color: 'text-green-600', bg: 'bg-green-100' },
                                    { title: 'บริการ 24 ชั่วโมง', desc: 'มีหมอดูพร้อมสแตนด์บายตลอดเวลา', icon: Clock, color: 'text-orange-600', bg: 'bg-orange-100' }
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-start gap-4">
                                        <div className={`flex-shrink-0 w-12 h-12 ${item.bg} rounded-xl flex items-center justify-center mt-1`}>
                                            <item.icon className={`w-6 h-6 ${item.color}`} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900 text-lg">{item.title}</h3>
                                            <p className="text-gray-500">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap gap-4">
                                <Link to="/advisors">
                                    <Button size="lg" className="h-14 px-8 text-lg bg-gray-900 hover:bg-gray-800 text-white rounded-xl shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
                                        ปรึกษาทันที
                                    </Button>
                                </Link>
                                <Link to="/contact">
                                    <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-2 rounded-xl text-gray-700 hover:bg-gray-50">
                                        ทำความรู้จักเรา
                                    </Button>
                                </Link>
                            </div>
                        </div>

                    </div>
                </div>
            </section>



            {/* Features Section */}
            <section className="py-16 bg-gradient-to-b from-purple-50/50 to-white">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12 max-w-3xl mx-auto">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            ทำไมต้องเลือกเรา
                        </h2>
                        <p className="text-gray-600 text-lg">
                            สิ่งที่ทำให้ ดูดวง24 แตกต่างและเป็นที่ไว้วางใจ
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <Card key={index} className="p-6 hover:shadow-xl transition-all duration-300 group">
                                    <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mb-4 group-hover:scale-110 transition-transform">
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Story Section */}
            <section className="py-16 bg-white">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                                เรื่องราวของเรา
                            </h2>
                            <div className="w-20 h-1 bg-gradient-to-r from-purple-600 to-pink-600 mx-auto"></div>
                        </div>

                        <div className="prose prose-lg max-w-none">
                            <p className="text-gray-700 leading-relaxed mb-6 text-center">
                                <strong className="text-purple-600">ดูดวง24</strong> เกิดจากความต้องการที่จะนำเทคโนโลยีสมัยใหม่
                                มาผสมผสานกับศาสตร์การทำนายโบราณ เพื่อให้ทุกคนสามารถเข้าถึงบริการดูดวงคุณภาพ
                                ได้ง่ายและสะดวกยิ่งขึ้น ไม่ว่าจะอยู่ที่ไหน เวลาใดก็ตาม
                            </p>
                            <p className="text-gray-700 leading-relaxed mb-6 text-center">
                                เราคัดสรรหมอดูที่มีความเชี่ยวชาญและประสบการณ์ในแต่ละสาขา ไม่ว่าจะเป็น โหราศาสตร์ไทย
                                ไพ่ทาโรต์ เลขศาสตร์ หรือดูลายมือ พร้อมระบบการจองและชำระเงินที่ปลอดภัย รวดเร็ว และโปร่งใส
                            </p>
                            <p className="text-gray-700 leading-relaxed text-center">
                                ด้วยทีมงานที่มีประสบการณ์และใส่ใจในทุกรายละเอียด เราพร้อมเป็นส่วนหนึ่งในการนำทางชีวิตของคุณ
                                ให้ก้าวไปข้างหน้าด้วยความมั่นใจและความชัดเจน
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            {/* CTA Section */}
            <section className="relative py-12 overflow-hidden">
                {/* Background Image with Overlay */}
                <div className="absolute inset-0 z-0">
                    <img
                        src={heroImage}
                        alt="Background"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-900/90 to-pink-900/90 mix-blend-multiply"></div>
                </div>

                <div className="container mx-auto px-4 text-center relative z-10 text-white">
                    <h2 className="text-2xl md:text-3xl font-bold mb-4">
                        พร้อมเริ่มต้นแล้วหรือยัง?
                    </h2>
                    <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
                        ค้นพบคำตอบและแนวทางในชีวิตของคุณวันนี้<br />
                        กับหมอดูมืออาชีพกว่า 100 ท่าน
                    </p>
                    <div className="flex flex-wrap gap-3 justify-center">
                        <Link to="/advisors">
                            <Button size="lg" className="bg-white text-purple-600 hover:bg-purple-50 px-6 py-2 text-base shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">
                                เริ่มดูดวงเลย
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Button>
                        </Link>
                        <Link to="/contact">
                            <Button size="lg" variant="outline" className="border border-white text-white hover:bg-white/10 px-6 py-2 text-base">
                                ติดต่อเรา
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};
