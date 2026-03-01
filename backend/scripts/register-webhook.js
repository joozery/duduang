
import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load env vars
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const RABBIT_API_URL = 'https://api.pgw.rabbit.co.th/public/webhooks'; // Production URL specific for Webhook registration? Check docs again if UAT differs.
// Based on user input: https://api.pgw.rabbit.co.th/public/webhooks

const registerWebhook = async () => {
    // ⚠️ IMPORTANT: This must be a PUBLIC HTTPS URL that Rabbit can reach. 
    // Localhost will NOT work unless you use ngrok.
    const YOUR_DOMAIN = process.env.BACKEND_URL || 'https://your-public-domain.com';
    const WEBHOOK_URL = `${YOUR_DOMAIN}/api/payments/webhook`;

    // Authorization Header from your Rabbit credentials
    const AUTH_HEADER = process.env.RABBIT_API_KEY;

    console.log(`🔌 Registering Webhook URL: ${WEBHOOK_URL}`);

    try {
        const response = await axios.post(
            RABBIT_API_URL,
            {
                hookUrl: WEBHOOK_URL
            },
            {
                headers: {
                    'Authorization': AUTH_HEADER,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            }
        );

        console.log('✅ Webhook Registered Successfully!');
        console.log('Response:', response.data);

    } catch (error) {
        console.error('❌ Failed to register webhook:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error(error.message);
        }
        console.log('\n💡 Hint: Make sure you use a real public HTTPS domain, not localhost.');
    }
};

registerWebhook();
