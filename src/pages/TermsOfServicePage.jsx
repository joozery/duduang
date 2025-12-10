import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const TermsOfServicePage = () => {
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
                            <FileText className="w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold mb-2">ข้อกำหนดการใช้งาน</h1>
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
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">1. การยอมรับข้อกำหนด</h2>
                            <p className="text-gray-700 leading-relaxed">
                                การเข้าใช้งานและใช้บริการของเว็บไซต์ดูดวงออนไลน์ ถือว่าคุณได้ยอมรับและตกลงที่จะปฏิบัติตามข้อกำหนดและเงื่อนไขการใช้งานนี้ทุกประการ
                                หากคุณไม่ยอมรับข้อกำหนดเหล่านี้ กรุณาหยุดการใช้งานเว็บไซต์ทันที
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. บริการของเรา</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                เว็บไซต์ของเราให้บริการ:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>แพลตฟอร์มเชื่อมต่อผู้ใช้บริการกับหมอดูมืออาชีพ</li>
                                <li>ระบบจองและชำระเงินออนไลน์</li>
                                <li>การให้คำปรึกษาผ่านระบบวิดีโอคอล</li>
                                <li>บริการดูดวงประเภทต่างๆ เช่น ไพ่ยิปซี, โหราศาสตร์, เลขศาสตร์</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. การสมัครสมาชิกและบัญชีผู้ใช้</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                เพื่อใช้บริการบางอย่าง คุณต้องสร้างบัญชีผู้ใช้ คุณยอมรับว่า:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>ข้อมูลที่ให้เราทั้งหมดเป็นข้อมูลที่ถูกต้องและเป็นปัจจุบัน</li>
                                <li>คุณจะรักษาความลับของรหัสผ่านและรับผิดชอบต่อกิจกรรมทั้งหมดภายใต้บัญชีของคุณ</li>
                                <li>คุณจะแจ้งเราทันทีหากมีการใช้บัญชีโดยไม่ได้รับอนุญาต</li>
                                <li>คุณต้องมีอายุอย่างน้อย 18 ปี หรือได้รับความยินยอมจากผู้ปกครอง</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. การชำระเงินและการคืนเงิน</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                ข้อกำหนดเกี่ยวกับการชำระเงิน:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>ราคาบริการจะแสดงเป็นสกุลเงินบาทไทย</li>
                                <li>คุณต้องชำระเงินล่วงหน้าก่อนการใช้บริการ</li>
                                <li>การชำระเงินทำผ่านระบบปลอดภัยของผู้ให้บริการชำระเงินที่เชื่อถือได้</li>
                                <li>การคืนเงินทำได้ภายใน 24 ชั่วโมงก่อนเวลานัดหมาย หักค่าธรรมเนียม 10%</li>
                                <li>การยกเลิกนัดหมายน้อยกว่า 24 ชั่วโมง จะไม่สามารถคืนเงินได้</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. ความรับผิดชอบของผู้ใช้</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                คุณตกลงที่จะไม่:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>ใช้บริการเพื่อวัตถุประสงค์ที่ผิดกฎหมายหรือไม่เหมาะสม</li>
                                <li>แอบอ้างเป็นบุคคลอื่นหรือให้ข้อมูลเท็จ</li>
                                <li>รบกวนหรือทำลายการทำงานของเว็บไซต์</li>
                                <li>ละเมิดสิทธิ์ทางทรัพย์สินทางปัญญาของเรา</li>
                                <li>ใช้ระบบอัตโนมัติหรือบอทในการเข้าถึงบริการ</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. ข้อจำกัดความรับผิด</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                คำแนะนำและการดูดวงที่ให้บริการโดยหมอดูบนแพลตฟอร์มนี้:
                            </p>
                            <ul className="list-disc pl-6 text-gray-700 space-y-2">
                                <li>เป็นเพียงคำแนะนำเชิงความเชื่อและความบันเทิงเท่านั้น</li>
                                <li>ไม่ควรใช้เป็นเกณฑ์หลักในการตัดสินใจที่สำคัญในชีวิต</li>
                                <li>เราไม่รับประกันความถูกต้องหรือผลลัพธ์ที่อาจเกิดขึ้น</li>
                                <li>เราไม่รับผิดชอบต่อการตัดสินใจหรือผลที่ตามมาจากการใช้บริการ</li>
                            </ul>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">7. ทรัพย์สินทางปัญญา</h2>
                            <p className="text-gray-700 leading-relaxed">
                                เนื้อหา โลโก้ รูปภาพ และทรัพย์สินทางปัญญาอื่นๆ บนเว็บไซต์นี้เป็นของเราหรือผู้อนุญาต
                                คุณไม่สามารถคัดลอก ทำซ้ำ หรือใช้งานโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">8. การเปลี่ยนแปลงข้อกำหนด</h2>
                            <p className="text-gray-700 leading-relaxed">
                                เราขอสงวนสิทธิ์ในการแก้ไขข้อกำหนดการใช้งานนี้โดยไม่ต้องแจ้งให้ทราบล่วงหน้า
                                การเปลี่ยนแปลงจะมีผลทันทีเมื่อประกาศบนเว็บไซต์ การใช้บริการต่อไปถือว่าคุณยอมรับการเปลี่ยนแปลงดังกล่าว
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">9. กฎหมายที่ใช้บังคับ</h2>
                            <p className="text-gray-700 leading-relaxed">
                                ข้อกำหนดนี้อยู่ภายใต้กฎหมายของประเทศไทย
                                ข้อพิพาทใดๆ จะอยู่ในเขตอำนาจศาลของประเทศไทย
                            </p>
                        </section>

                        <section className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">10. ติดต่อเรา</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                หากคุณมีคำถามเกี่ยวกับข้อกำหนดการใช้งานนี้ กรุณาติดต่อเราที่:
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
