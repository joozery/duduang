import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { sendAdvisorRegistrationEmail, sendAdvisorApprovedEmail } from './src/services/email.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env vars
dotenv.config();

const testEmails = [
    'sixkablacklist@gmail.com',
    'wooyoumarketing@gmail.com'
];

const runTest = async () => {
    console.log('🚀 Starting Email Test...');

    for (const email of testEmails) {
        console.log(`\n📨 Sending to: ${email}`);

        // 1. Test Registration Email
        try {
            console.log('   - Sending Registration Email...');
            await sendAdvisorRegistrationEmail(email, 'Test User (ทดสอบ)');
            console.log('   ✅ Registration Email Sent');
        } catch (error) {
            console.error('   ❌ Registration Email Failed:', error.message);
        }

        // 2. Test Approval Email
        try {
            console.log('   - Sending Approval Email...');
            await sendAdvisorApprovedEmail(email, 'Test User (ทดสอบ)');
            console.log('   ✅ Approval Email Sent');
        } catch (error) {
            console.error('   ❌ Approval Email Failed:', error.message);
        }
    }

    console.log('\n✨ Test Complete');
    process.exit(0);
};

runTest();
