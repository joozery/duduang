import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const PrivacyPolicyPage = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-gradient-to-br from-primary-600 to-primary-500 text-white py-12">
                <div className="container mx-auto px-4">
                    <Link to="/" className="inline-flex items-center gap-2 text-white/90 hover:text-white mb-6 transition">
                        <ArrowLeft className="w-5 h-5" />
                        กลับหน้าแรก
                    </Link>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                            <Shield className="w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold mb-2">นโยบายความเป็นส่วนตัว</h1>
                            <p className="text-white/90">อัปเดตล่าสุด: 10 ธันวาคม 2567</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm p-6 md:p-10">
                    <div className="prose prose-lg max-w-none">
                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">1. ข้อมูลที่เรารวบรวม</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                เราให้ความสำคัญกับความเป็นส่วนตัวของคุณ เรารวบรวมข้อมูลต่อไปนี้เพื่อให้บริการแก่คุณ:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>ข้อมูลส่วนบุคคล เช่น ชื่อ, อีเมล, เบอร์โทรศัพท์</li>
                                <li>ข้อมูลการชำระเงินผ่านระบบปลอดภัย</li>
                                <li>ข้อมูลการจองและการใช้บริการ</li>
                                <li>ข้อมูลเกี่ยวกับวันเกิดและข้อมูลสำหรับการดูดวง</li>
                                <li>ข้อมูลการใช้งานเว็บไซต์ผ่าน Cookies และเทคโนโลยีที่คล้ายคลึงกัน</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. วัตถุประสงค์ในการใช้ข้อมูล</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                เราใช้ข้อมูลของคุณเพื่อวัตถุประสงค์ดังต่อไปนี้:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>ให้บริการดูดวงออนไลน์และจัดการการจองของคุณ</li>
                                <li>ประมวลผลการชำระเงินและออกใบเสร็จ</li>
                                <li>ติดต่อสื่อสารเกี่ยวกับการให้บริการ</li>
                                <li>ปรับปรุงและพัฒนาบริการของเรา</li>
                                <li>ส่งข้อมูลข่าวสารและโปรโมชั่น (หากคุณยินยอม)</li>
                                <li>วิเคราะห์การใช้งานเพื่อปรับปรุงประสบการณ์ผู้ใช้</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. การแบ่งปันข้อมูล</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                เราจะไม่เปิดเผยข้อมูลส่วนบุคคลของคุณให้แก่บุคคลที่สาม ยกเว้นในกรณีต่อไปนี้:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>หมอดูที่คุณจองเพื่อให้บริการแก่คุณ</li>
                                <li>ผู้ให้บริการที่เกี่ยวข้องกับการชำระเงิน</li>
                                <li>เมื่อมีกฎหมายหรือคำสั่งศาลกำหนด</li>
                                <li>เพื่อปกป้องสิทธิและความปลอดภัยของเราและผู้ใช้งานคนอื่น</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. คุกกี้ (Cookies)</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                เราใช้คุกกี้และเทคโนโลยีที่คล้ายคลึงกันเพื่อ:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>จดจำการตั้งค่าและข้อมูลการเข้าสู่ระบบของคุณ</li>
                                <li>วิเคราะห์การใช้งานเว็บไซต์</li>
                                <li>ปรับปรุงประสบการณ์การใช้งาน</li>
                            </ul>
                            <p className="text-gray-700 leading-relaxed mt-4">
                                คุณสามารถปฏิเสธการใช้คุกกี้ได้ผ่านการตั้งค่าเบราว์เซอร์ของคุณ
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. ความปลอดภัยของข้อมูล</h2>
                            <p className="text-gray-700 leading-relaxed">
                                เราใช้มาตรการรักษาความปลอดภัยที่เหมาะสมเพื่อปกป้องข้อมูลของคุณจากการเข้าถึง การใช้งาน
                                หรือการเปิดเผยโดยไม่ได้รับอนุญาต รวมถึงการเข้ารหัสข้อมูลและการจำกัดการเข้าถึงข้อมูล
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. สิทธิของคุณ</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                คุณมีสิทธิ์ในการ:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>เข้าถึงและขอสำเนาข้อมูลส่วนบุคคลของคุณ</li>
                                <li>แก้ไขข้อมูลส่วนบุคคลที่ไม่ถูกต้อง</li>
                                <li>ขอให้ลบข้อมูลส่วนบุคคลของคุณ</li>
                                <li>คัดค้านการประมวลผลข้อมูลส่วนบุคคล</li>
                                <li>ถอนความยินยอมในการประมวลผลข้อมูล</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">7. การเปลี่ยนแปลงนโยบาย</h2>
                            <p className="text-gray-700 leading-relaxed">
                                เราอาจปรับปรุงนโยบายความเป็นส่วนตัวนี้เป็นครั้งคราว การเปลี่ยนแปลงใดๆ
                                จะถูกประกาศบนหน้านี้พร้อมวันที่อัปเดตล่าสุด
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">8. ติดต่อเรา</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                หากคุณมีคำถามเกี่ยวกับนโยบายความเป็นส่วนตัวนี้ กรุณาติดต่อเราที่:
                            </p>
                            <div className="bg-gray-50 rounded-xl p-6">
                                <p className="text-gray-700 font-medium">อีเมล: info@horoscope.com</p>
                                <p className="text-gray-700 font-medium">โทร: 02-123-4567</p>
                                <p className="text-gray-700 font-medium">ที่อยู่: กรุงเทพมหานคร, ประเทศไทย</p>
                            </div>
                        </section>
                    </div>

                    {/* Back Button */}
                    <div className="mt-12 pt-8 border-t border-gray-200">
                        <Link to="/">
                            <Button variant="outline" className="gap-2">
                                <ArrowLeft className="w-4 h-4" />
                                กลับหน้าแรก
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};
