import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '../.env');

const updateEnv = () => {
    let envContent = '';
    try {
        envContent = fs.readFileSync(envPath, 'utf8');
    } catch (err) {
        console.log('Creating new .env file');
    }

    const newConfigs = {
        SMTP_HOST: 'smtp.gmail.com',
        SMTP_PORT: '587',
        SMTP_SECURE: 'false',
        SMTP_USER: 'doduang24@gmail.com',
        SMTP_PASS: 'lwvx ciqm nnro craw',
        SMTP_FROM_EMAIL: 'doduang24@gmail.com',
        SMTP_FROM_NAME: 'DuDuang Official'
    };

    let newEnvContent = envContent;

    // Update or Append keys
    for (const [key, value] of Object.entries(newConfigs)) {
        const regex = new RegExp(`^${key}=.*`, 'm');
        if (regex.test(newEnvContent)) {
            newEnvContent = newEnvContent.replace(regex, `${key}=${value}`);
        } else {
            newEnvContent += `\n${key}=${value}`;
        }
    }

    // Clean up multiple newlines
    newEnvContent = newEnvContent.replace(/\n\s*\n/g, '\n');

    fs.writeFileSync(envPath, newEnvContent.trim() + '\n');
    console.log('✅ Updated .env successfully');
};

updateEnv();
