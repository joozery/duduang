import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';
import {
    Facebook,
    Twitter,
    Instagram,
    Mail,
    Phone,
    MapPin,
    ArrowRight,
    Star,
    ShieldCheck,
    Globe
} from 'lucide-react';

export const Footer = () => {
    return (
        <footer className="bg-slate-950 text-slate-300 relative overflow-hidden border-t border-slate-800">
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600"></div>
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-900/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-10 w-60 h-60 bg-blue-900/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="container mx-auto px-4 pt-16 pb-10 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">

                    {/* Brand Column */}
                    <div className="space-y-6">
                        <Link to="/" className="inline-block">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm">
                                    <img src={logo} alt="Logo" className="h-16 w-auto object-contain" />
                                </div>
                                <div className="flex flex-col justify-center h-16">
                                    <span className="text-xl font-bold text-white tracking-wide">ดูดวง24.com</span>
                                </div>
                            </div>
                        </Link>
                        <p className="text-slate-400 leading-relaxed text-sm pr-4">
                            แพลตฟอร์มดูดวงออนไลน์ชั้นนำของไทย ที่รวบรวมนักพยากรณ์มืออาชีพครบทุกศาสตร์ พร้อมให้คำปรึกษาตลอด 24 ชั่วโมง ใช้งานง่าย ปลอดภัย และเป็นส่วนตัว
                        </p>

                        {/* Newsletter Mini */}
                        <div className="pt-2">
                            <p className="text-xs font-semibold text-white mb-2 uppercase tracking-wider">รับข่าวสารและโปรโมชั่น</p>
                            <div className="flex gap-2">
                                <input
                                    type="email"
                                    placeholder="อีเมลของคุณ"
                                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:border-purple-500 transition-colors"
                                />
                                <button className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg p-2 transition-colors">
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Services Column */}
                    <div>
                        <h3 className="font-bold text-white text-lg mb-6">บริการของเรา</h3>
                        <ul className="space-y-3 text-sm">
                            {[
                                { name: 'ดูดวงไพ่ยิปซี', link: '/category/tarot' },
                                { name: 'โหราศาสตร์ไทย', link: '/category/thai' },
                                { name: 'ดูลายมือ', link: '/category/palm' },
                                { name: 'ตั้งชื่อมงคล', link: '/category/name' },
                                { name: 'ฤกษ์ยามงามดี', link: '/category/auspicious' },
                                { name: 'เบอร์มงคล', link: '/category/number' }
                            ].map((item, index) => (
                                <li key={index}>
                                    <Link to={item.link} className="text-slate-400 hover:text-purple-400 transition-all flex items-center gap-2 group">
                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover:bg-purple-500 transition-colors"></span>
                                        <span className="group-hover:translate-x-1 transition-transform">{item.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Quick Links Column */}
                    <div>
                        <h3 className="font-bold text-white text-lg mb-6">เมนูด่วน</h3>
                        <ul className="space-y-3 text-sm">
                            {[
                                { name: 'หน้าแรก', link: '/' },
                                { name: 'ค้นหาหมอดู', link: '/advisors' },
                                { name: 'บทความน่ารู้', link: '/articles' },
                                { name: 'สมัครเป็นหมอดู', link: '/become-advisor' },
                                { name: 'เกี่ยวกับเรา', link: '/about' },
                                { name: 'ติดต่อเรา', link: '/contact' }
                            ].map((item, index) => (
                                <li key={index}>
                                    <Link to={item.link} className="text-slate-400 hover:text-purple-400 transition-colors">
                                        {item.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact & Social Column */}
                    <div>
                        <h3 className="font-bold text-white text-lg mb-6">ติดต่อสอบถาม</h3>
                        <ul className="space-y-4 text-sm">

                            <li className="flex items-center gap-3">
                                <div className="p-2 bg-slate-900 rounded-lg text-purple-400">
                                    <Mail className="w-4 h-4" />
                                </div>
                                <span className="text-slate-400">doduang24@gmail.com</span>
                            </li>
                            <li>
                                <a
                                    href="https://lin.ee/gEIkV7Y"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-3 group"
                                >
                                    <div className="p-2 bg-slate-900 rounded-lg text-[#00B900] group-hover:bg-[#00B900] group-hover:text-white transition-all">
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                                        </svg>
                                    </div>
                                    <span className="text-slate-400 group-hover:text-white transition-colors">Line Official</span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href="https://www.facebook.com/share/1FZLEQUXTB/?mibextid=wwXIfr"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-3 group"
                                >
                                    <div className="p-2 bg-slate-900 rounded-lg text-[#1877F2] group-hover:bg-[#1877F2] group-hover:text-white transition-all">
                                        <Facebook className="w-4 h-4" />
                                    </div>
                                    <span className="text-slate-400 group-hover:text-white transition-colors">Facebook Page</span>
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-slate-800/50 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-slate-500 text-sm">
                        © {new Date().getFullYear()} www.ดูดวง24.com สงวนลิขสิทธิ์.
                    </p>
                    <div className="flex flex-wrap justify-center gap-6 text-sm">
                        <Link to="/privacy" className="text-slate-500 hover:text-white transition-colors">
                            นโยบายความเป็นส่วนตัว
                        </Link>
                        <Link to="/terms" className="text-slate-500 hover:text-white transition-colors">
                            ข้อกำหนดการใช้งาน
                        </Link>
                        <Link to="/sitemap" className="text-slate-500 hover:text-white transition-colors">
                            แผนผังเว็บไซต์
                        </Link>
                    </div>

                    {/* Trust Badges (Decor) */}
                    <div className="flex items-center gap-3 opacity-60">
                        <ShieldCheck className="w-5 h-5 text-green-500" />
                        <Globe className="w-5 h-5 text-blue-500" />
                        <div className="text-xs text-slate-600 font-medium">SSL Secured</div>
                    </div>
                </div>
            </div>
        </footer>
    );
};
