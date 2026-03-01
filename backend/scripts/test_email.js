import { sendEmail } from '../src/services/email.service.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env
dotenv.config({ path: join(__dirname, '../.env') });

const testEmail = async () => {
    console.log('📧 Testing Email Service...');
    console.log('Config:');
    console.log(`- Host: ${process.env.SMTP_HOST}`);
    console.log(`- User: ${process.env.SMTP_USER}`);
    console.log(`- Pass: ${process.env.SMTP_PASS ? 'Set (Hidden)' : 'Not Set'}`);

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.error('❌ Error: SMTP_USER or SMTP_PASS is missing in .env');
        return;
    }

    const result = await sendEmail({
        to: process.env.SMTP_USER, // Send to self
        subject: 'Test Email from DuDuang System',
        html: `
            <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ccc; border-radius: 8px;">
                <h2 style="color: green;">✅ Email Service is Working!</h2>
                <p>This is a test email sending via App Password.</p>
                <p>Time: ${new Date().toLocaleString()}</p>
            </div>
        `,
        text: 'This is a test email sending via App Password.'
    });

    if (result) {
        console.log('✅ Test Passed! Check your inbox.');
    } else {
        console.log('❌ Test Failed. Check console for errors.');
    }
    process.exit(0);
};

testEmail();
