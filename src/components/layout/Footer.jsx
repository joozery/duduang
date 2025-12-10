import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';

export const Footer = () => {
    return (
        <footer className="bg-gray-900 text-gray-300">
            <div className="container mx-auto px-6 py-12">
                <div className="grid md:grid-cols-4 gap-8 mb-8">
                    {/* Brand */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <img src={logo} alt="ดูดวงออนไลน์" className="w-10 h-10 object-contain" />
                            <span className="font-bold text-xl text-white">ดูดวงออนไลน์</span>
                        </div>
                        <p className="text-sm leading-relaxed">
                            แพลตฟอร์มดูดวงออนไลน์ชั้นนำของไทย เชื่อมต่อคุณกับหมอดูมืออาชีพผ่านระบบวิดีโอคอล
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="font-bold text-white mb-4">ลิงก์ด่วน</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/" className="hover:text-primary-400 transition">
                                    หน้าแรก
                                </Link>
                            </li>
                            <li>
                                <Link to="/advisors" className="hover:text-primary-400 transition">
                                    หมอดูทั้งหมด
                                </Link>
                            </li>
                            <li>
                                <Link to="/register" className="hover:text-primary-400 transition">
                                    สมัครสมาชิก
                                </Link>
                            </li>
                            <li>
                                <Link to="/login" className="hover:text-primary-400 transition">
                                    เข้าสู่ระบบ
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Services */}
                    <div>
                        <h3 className="font-bold text-white mb-4">บริการของเรา</h3>
                        <ul className="space-y-2 text-sm">
                            <li>ดูดวงไพ่ยิปซี</li>
                            <li>โหราศาสตร์ไทย</li>
                            <li>เลขศาสตร์</li>
                            <li>ดูดวงตามวันเกิด</li>
                            <li>ทำนายอนาคต</li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="font-bold text-white mb-4">ติดต่อเรา</h3>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                info@horoscope.com
                            </li>
                            <li className="flex items-center gap-2">
                                <Phone className="w-4 h-4" />
                                02-123-4567
                            </li>
                            <li className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" />
                                กรุงเทพมหานคร, ประเทศไทย
                            </li>
                        </ul>

                        {/* Social Links */}
                        <div className="flex gap-3 mt-4">
                            <a href="#" className="w-8 h-8 bg-gray-800 hover:bg-primary-500 rounded-lg flex items-center justify-center transition">
                                <Facebook className="w-4 h-4" />
                            </a>
                            <a href="#" className="w-8 h-8 bg-gray-800 hover:bg-primary-500 rounded-lg flex items-center justify-center transition">
                                <Twitter className="w-4 h-4" />
                            </a>
                            <a href="#" className="w-8 h-8 bg-gray-800 hover:bg-primary-500 rounded-lg flex items-center justify-center transition">
                                <Instagram className="w-4 h-4" />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
                    <p>© 2024 ดูดวงออนไลน์. สงวนลิขสิทธิ์.</p>
                    <div className="flex gap-6">
                        <Link to="/privacy" className="hover:text-primary-400 transition">
                            นโยบายความเป็นส่วนตัว
                        </Link>
                        <Link to="/terms" className="hover:text-primary-400 transition">
                            ข้อกำหนดการใช้งาน
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};
