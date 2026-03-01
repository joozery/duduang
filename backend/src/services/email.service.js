import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env vars if not loaded
dotenv.config({ path: join(__dirname, '../../.env') });

const createTransporter = () => {
    // Check if SMTP credentials are provided
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
        console.warn('⚠️ SMTP Configuration missing. Email will not be sent.');
        return null;
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
};

export const sendEmail = async ({ to, subject, html, text }) => {
    const transporter = createTransporter();

    if (!transporter) {
        console.log(`[Mock Email] To: ${to}, Subject: ${subject}`);
        return false;
    }

    try {
        const info = await transporter.sendMail({
            from: `"${process.env.SMTP_FROM_NAME || 'DuDuang App'}" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
            to,
            subject,
            text,
            html,
        });

        console.log('✅ Email sent: %s', info.messageId);
        return true;
    } catch (error) {
        console.error('❌ Error sending email:', error);
        return false;
    }
};

export const sendAdvisorRegistrationEmail = async (email, name) => {
    const subject = 'ยืนยันการสมัครเป็นหมอดู - DuDuang';
    const html = `
        <div style="font-family: 'Sarabun', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #6d28d9;">DuDuang</h1>
            </div>
            
            <div style="background-color: #f9fafb; padding: 30px; border-radius: 10px; border: 1px solid #e5e7eb;">
                <h2 style="color: #1f2937; margin-top: 0;">สวัสดีครับ คุณ ${name}</h2>
                
                <p style="font-size: 16px; line-height: 1.6;">
                    เราได้รับข้อมูลการสมัครเป็นหมอดูของคุณเรียบร้อยแล้วครับ
                    ขอบคุณที่ให้ความสนใจร่วมเป็นส่วนหนึ่งของครอบครัว DuDuang
                </p>
                
                <div style="margin: 25px 0; padding: 15px; background-color: #f3f4f6; border-left: 4px solid #6d28d9; border-radius: 4px;">
                    <p style="margin: 0; font-weight: bold;">สถานะ: รอการตรวจสอบ (Pending Approval)</p>
                </div>
                
                <p style="font-size: 16px; line-height: 1.6;">
                    ทีมงานจะทำการตรวจสอบข้อมูลและเอกสารของคุณโดยเร็วที่สุด 
                    และจะแจ้งผลการพิจารณาให้ทราบทางอีเมลนี้ภายใน 1-3 วันทำการ
                </p>
                
                <p style="margin-top: 30px; font-size: 14px; color: #6b7280;">
                    หากมีข้อสงสัยเพิ่มเติม สามารถติดต่อเราได้ที่ support@duduang.com
                </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; font-size: 12px; color: #9ca3af;">
                &copy; ${new Date().getFullYear()} DuDuang Application. All rights reserved.
            </div>
        </div>
    `;

    return sendEmail({
        to: email,
        subject,
        html,
        text: `สวัสดีคุณ ${name}, เราได้รับข้อมูลการสมัครของคุณแล้ว และอยู่ระหว่างการตรวจสอบ`,
    });
};

export const sendNewAdvisorNotificationEmail = async (advisorData) => {
    const adminEmail = process.env.SMTP_USER; // Send to our own email
    const subject = `📢 มีหมอดูสมัครใหม่: ${advisorData.displayName}`;

    const html = `
        <div style="font-family: 'Sarabun', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="background-color: #fff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
                <h2 style="color: #6d28d9; margin-top: 0;">มีรายการสมัคร Advisor ใหม่</h2>
                
                <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; width: 120px; font-weight: bold;">ชื่อที่ใช้แสดง:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee;">${advisorData.displayName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">ชื่อจริง:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee;">${advisorData.fullName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">อีเมล:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee;">${advisorData.email}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">เบอร์โทร:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee;">${advisorData.phone}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">ความเชี่ยวชาญ:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee;">${advisorData.specialties.join(', ')}</td>
                    </tr>
                </table>

                <div style="margin-top: 25px; text-align: center;">
                    <a href="${process.env.CLIENT_URL || 'https://www.ดูดวง24.com'}/admin/advisors" 
                       style="background-color: #6d28d9; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                       ตรวจสอบและอนุมัติ
                    </a>
                </div>
            </div>
        </div>
    `;

    return sendEmail({
        to: adminEmail,
        subject,
        html,
        text: `มีหมอดูสมัครใหม่: ${advisorData.displayName} (${advisorData.email})`
    });
};

export const sendQuickQuestionAnswerNotification = async (userEmail, userName, advisorName, question, answer, bookingId) => {
    const subject = `✅ หมอดูตอบคำถามของคุณแล้ว`;
    const shortenAnswer = answer.length > 100 ? answer.substring(0, 100) + '...' : answer;
    const chatUrl = `${process.env.CLIENT_URL || 'https://www.ดูดวง24.com'}/chat/${bookingId}`;

    const html = `
        <div style="font-family: 'Sarabun', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="background-color: #fff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
                <h2 style="color: #6d28d9; margin-top: 0;">✅ หมอดูตอบคำถามของคุณแล้ว</h2>
                
                <p>สวัสดีคุณ <strong>${userName}</strong>,</p>
                <p>อาจารย์ <strong>${advisorName}</strong> ได้ตอบคำถามของคุณแล้ว:</p>
                
                <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #8b5cf6;">
                    <p style="margin: 0 0 10px 0; font-weight: bold; color: #6d28d9;">คำถาม:</p>
                    <p style="margin: 0 0 15px 0;">"${question}"</p>
                    <p style="margin: 0 0 10px 0; font-weight: bold; color: #059669;">คำตอบ:</p>
                    <p style="margin: 0;">"${shortenAnswer}"</p>
                </div>
                
                <div style="margin-top: 25px; text-align: center;">
                    <a href="${chatUrl}" 
                       style="background-color: #6d28d9; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                       ดูคำตอบทั้งหมด
                    </a>
                </div>
                
                <p style="margin-top: 20px; font-size: 14px; color: #6b7280;">
                    คลิกลิงก์ด้านบนเพื่อเข้าสู่แชทและดูคำตอบทั้งหมด
                </p>
            </div>
        </div>
    `;

    return sendEmail({
        to: userEmail,
        subject,
        html,
        text: `หมอดู ${advisorName} ตอบคำถามของคุณแล้ว: "${shortenAnswer}"`
    });
};

export const sendAdvisorReplyNotification = async (userEmail, userName, advisorName, bookingId) => {
    const subject = `💬 อาจารย์ ${advisorName} ตอบกลับแชทแล้ว`;
    const chatUrl = `${process.env.CLIENT_URL || 'https://www.ดูดวง24.com'}/chat/${bookingId}`;

    const html = `
        <div style="font-family: 'Sarabun', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="background-color: #fff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
                <h2 style="color: #6d28d9; margin-top: 0;">💬 อาจารย์ตอบกลับแชทแล้ว</h2>
                
                <p>สวัสดีคุณ <strong>${userName}</strong>,</p>
                <p>อาจารย์ <strong>${advisorName}</strong> ได้ส่งข้อความตอบกลับในห้องแชทของคุณแล้ว</p>
                
                <div style="margin-top: 25px; text-align: center;">
                    <a href="${chatUrl}" 
                       style="background-color: #6d28d9; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                       อ่านข้อความและพูดคุยต่อ
                    </a>
                </div>
                
                <p style="margin-top: 20px; font-size: 14px; color: #6b7280;">
                    คลิกลิงก์ด้านบนเพื่อเข้าสู่ห้องแชทได้ทันทีครับ
                </p>
            </div>
        </div>
    `;

    return sendEmail({
        to: userEmail,
        subject,
        html,
        text: `อาจารย์ ${advisorName} ได้ตอบกลับแชทของคุณแล้ว สามารถเข้าดูได้ที่ ${chatUrl}`
    });
};

export const sendPasswordResetEmail = async (email, resetToken) => {
    const resetUrl = `${process.env.CLIENT_URL || 'https://www.ดูดวง24.com'}/reset-password/${resetToken}`;
    const subject = '🔐 รีเซ็ตรหัสผ่าน - DuDuang';

    const html = `
        <div style="font-family: 'Sarabun', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="background-color: #fff; padding: 30px; border: 1px solid #e5e7eb; border-radius: 8px;">
                <h2 style="color: #6d28d9; margin-top: 0;">รีเซ็ตรหัสผ่าน</h2>
                
                <p>สวัสดีครับ,</p>
                <p>เราได้รับคำขอรีเซ็ตรหัสผ่านสำหรับบัญชีของคุณ</p>
                
                <div style="margin: 25px 0; text-align: center;">
                    <a href="${resetUrl}" 
                       style="background-color: #6d28d9; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                       รีเซ็ตรหัสผ่าน
                    </a>
                </div>
                
                <p style="font-size: 14px; color: #6b7280; margin-top: 20px;">
                    หรือคัดลอกลิงก์นี้ไปวางในเบราว์เซอร์:<br/>
                    <a href="${resetUrl}" style="color: #6d28d9; word-break: break-all;">${resetUrl}</a>
                </p>
                
                <div style="margin-top: 25px; padding: 15px; background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
                    <p style="margin: 0; font-size: 14px; color: #92400e;">
                        <strong>⚠️ ข้อควรระวัง:</strong><br/>
                        • ลิงก์นี้จะหมดอายุใน 10 นาที<br/>
                        • หากคุณไม่ได้ขอรีเซ็ตรหัสผ่าน กรุณาเพิกเฉยต่ออีเมลนี้<br/>
                        • รหัสผ่านของคุณจะไม่เปลี่ยนแปลงจนกว่าคุณจะคลิกลิงก์และตั้งรหัสผ่านใหม่
                    </p>
                </div>
                
                <p style="margin-top: 20px; font-size: 14px; color: #6b7280;">
                    หากมีข้อสงสัยเพิ่มเติม สามารถติดต่อเราได้ที่ support@duduang.com
                </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; font-size: 12px; color: #9ca3af;">
                &copy; ${new Date().getFullYear()} DuDuang Application. All rights reserved.
            </div>
        </div>
    `;

    return sendEmail({
        to: email,
        subject,
        html,
        text: `รีเซ็ตรหัสผ่าน: ${resetUrl}\n\nลิงก์นี้จะหมดอายุใน 10 นาที`
    });
};

export const sendWelcomeEmail = async (email, name) => {
    const subject = 'ยินดีต้อนรับสู่ DuDuang - ดูดวงออนไลน์ 24 ชม.';
    const html = `
        <div style="font-family: 'Sarabun', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #6d28d9;">DuDuang</h1>
            </div>
            
            <div style="background-color: #f9fafb; padding: 30px; border-radius: 10px; border: 1px solid #e5e7eb;">
                <h2 style="color: #1f2937; margin-top: 0;">ยินดีต้อนรับคุณ ${name} 🎉</h2>
                
                <p style="font-size: 16px; line-height: 1.6;">
                    ขอบคุณที่สมัครสมาชิกกับ DuDuang Application ครับ
                    ตอนนี้คุณสามารถเลือกดูดวงกับหมอดูชื่อดังหลากหลายศาสตร์ได้ทันทีตลอด 24 ชั่วโมง
                </p>
                
                <div style="margin: 25px 0; text-align: center;">
                    <a href="${process.env.CLIENT_URL || 'https://www.ดูดวง24.com'}" 
                       style="background-color: #6d28d9; color: white; padding: 12px 25px; text-decoration: none; border-radius: 30px; font-weight: bold; display: inline-block;">
                       เริ่มดูดวงเลย
                    </a>
                </div>
                
                <p style="font-size: 14px; color: #6b7280; text-align: center;">
                    ขอให้วันนี้เป็นวันที่ดีของคุณครับ 🌟
                </p>
            </div>
        </div>
    `;

    return sendEmail({
        to: email,
        subject,
        html,
        text: `ยินดีต้อนรับคุณ ${name} สู่ DuDuang Application`,
    });
};

export const sendQuickQuestionNotification = async (advisorEmail, advisorName, userName, questionText, bookingId) => {
    const subject = `🔔 มีคำถามใหม่จากคุณ ${userName}`;
    const shortenQuestion = questionText.length > 50 ? questionText.substring(0, 50) + '...' : questionText;
    const chatUrl = bookingId
        ? `${process.env.CLIENT_URL || 'https://www.ดูดวง24.com'}/chat/${bookingId}`
        : `${process.env.CLIENT_URL || 'https://www.ดูดวง24.com'}/advisor-dashboard`;

    const html = `
        <div style="font-family: 'Sarabun', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="background-color: #fff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
                <h2 style="color: #6d28d9; margin-top: 0;">มีคำถามใหม่รอให้คําตอบ</h2>
                
                <p>สวัสดีครับ อาจารย์ ${advisorName},</p>
                <p>คุณ <strong>${userName}</strong> ได้ส่งคำถามถึงคุณ:</p>
                
                <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #8b5cf6;">
                    "${shortenQuestion}"
                </div>
                
                <div style="margin-top: 25px; text-align: center;">
                    <a href="${chatUrl}" 
                       style="background-color: #6d28d9; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                       ตอบคำถามทันที
                    </a>
                </div>
            </div>
        </div>
    `;

    return sendEmail({
        to: advisorEmail,
        subject,
        html,
        text: `มีคำถามใหม่จากคุณ ${userName}: "${shortenQuestion}"`
    });
};

export const sendBookingNotification = async (advisorEmail, advisorName, userName, bookingType, bookingTime) => {
    let typeLabel;
    switch (bookingType) {
        case 'video': typeLabel = 'วิดีโอคอล (Video Call)'; break;
        case 'chat': typeLabel = 'สนทนาผ่านแชท (Chat)'; break;
        default: typeLabel = 'โทรศัพท์ (Audio Call)';
    }
    const dateStr = new Date(bookingTime).toLocaleString('th-TH');
    const subject = `📅 มีการจองคิวใหม่: ${typeLabel} จากคุณ ${userName}`;

    const html = `
        <div style="font-family: 'Sarabun', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="background-color: #fff; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
                <h2 style="color: #6d28d9; margin-top: 0;">🎉 มีลูกค้าจองคิวใหม่!</h2>
                
                <p>สวัสดีครับ อาจารย์ ${advisorName},</p>
                <p>คุณ <strong>${userName}</strong> ได้ทำการจองคิวดูดวงกับคุณ รายละเอียดดังนี้:</p>
                
                <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; width: 120px; font-weight: bold;">รูปแบบ:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; color: #6d28d9;">${typeLabel}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">เวลาที่จอง:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee;">${dateStr}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">ลูกค้า:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #eee;">${userName}</td>
                    </tr>
                </table>

                <div style="margin-top: 25px; text-align: center;">
                    <a href="${process.env.CLIENT_URL || 'https://www.ดูดวง24.com'}/advisor-dashboard" 
                       style="background-color: #6d28d9; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                       ดูตารางนัดหมาย
                    </a>
                </div>
                
                <p style="margin-top: 20px; font-size: 14px; color: #ef4444;">
                    *กรุณาเตรียมตัวก่อนถึงเวลานัดหมาย 5-10 นาที
                </p>
            </div>
        </div>
    `;

    return sendEmail({
        to: advisorEmail,
        subject,
        html,
        text: `มีการจองคิวใหม่ (${typeLabel}) จากคุณ ${userName} เวลา ${dateStr}`
    });
};

export const sendAdvisorApprovedEmail = async (email, name) => {
    const subject = '🎉 บัญชีหมอดูได้รับการอนุมัติแล้ว - DuDuang';
    const loginUrl = `${process.env.CLIENT_URL || 'https://www.ดูดวง24.com'}/login`;

    const html = `
        <div style="font-family: 'Sarabun', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #6d28d9;">DuDuang</h1>
            </div>
            
            <div style="background-color: #f9fafb; padding: 30px; border-radius: 10px; border: 1px solid #e5e7eb;">
                <h2 style="color: #059669; margin-top: 0;">ยินดีด้วย! บัญชีของคุณได้รับการอนุมัติแล้ว 🎉</h2>
                
                <p style="font-size: 16px; line-height: 1.6;">
                    สวัสดีครับ คุณ ${name}<br><br>
                    ทางทีมงาน DuDuang ได้ตรวจสอบข้อมูลและเอกสารของคุณเรียบร้อยแล้ว
                    และมีความยินดีที่จะแจ้งให้ทราบว่า <strong>บัญชีหมอดูของคุณได้รับการอนุมัติแล้ว</strong>
                </p>
                
                <div style="margin: 25px 0; padding: 15px; background-color: #ecfdf5; border-left: 4px solid #059669; border-radius: 4px;">
                    <p style="margin: 0; font-weight: bold; color: #065f46;">
                        ตอนนี้คุณสามารถเข้าสู่ระบบและเริ่มเปิดรับคิวดูดวงได้ทันที
                    </p>
                </div>
                
                <p style="font-size: 16px; line-height: 1.6;">
                    แนะนำขั้นตอนต่อไป:
                    <ol>
                        <li>เข้าสู่ระบบด้วยอีเมลของคุณ</li>
                        <li>ไปที่หน้า "แดชบอร์ดหมอดู" (Advisor Dashboard)</li>
                        <li>ตั้งค่าตารางเวลาทำงาน (Schedule)</li>
                        <li>เปิดสถานะเป็น "ออนไลน์" เพื่อเริ่มรับงาน</li>
                    </ol>
                </p>
                
                <div style="margin: 30px 0; text-align: center;">
                    <a href="${loginUrl}" 
                       style="background-color: #6d28d9; color: white; padding: 12px 30px; text-decoration: none; border-radius: 30px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px -1px rgba(109, 40, 217, 0.5);">
                       เข้าสู่ระบบทันที
                    </a>
                </div>
                
                <p style="font-size: 14px; color: #6b7280; text-align: center; margin-top: 30px;">
                    หากมีข้อสงสัยหรือต้องการความช่วยเหลือ ติดต่อเราได้ที่ support@duduang.com
                </p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; font-size: 12px; color: #9ca3af;">
                &copy; ${new Date().getFullYear()} DuDuang Application. All rights reserved.
            </div>
        </div>
    `;

    return sendEmail({
        to: email,
        subject,
        html,
        text: `สวัสดีคุณ ${name}, บัญชีหมอดูของคุณได้รับการอนุมัติแล้ว สามารถเข้าสู่ระบบได้เลยที่ ${loginUrl}`
    });
};
