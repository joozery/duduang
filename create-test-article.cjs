const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const path = require('path');

const API_URL = 'http://localhost:5000/api';

async function run() {
    try {
        console.log('🚀 Starting Article Creation Script (API Only Mode)...');

        let token = null;

        // Try Strategy 1: Default Admin
        try {
            console.log('🔐 Trying Login: admin@dudung.com');
            const res = await axios.post(`${API_URL}/auth/login`, {
                email: 'admin@dudung.com',
                password: 'password123'
            });
            token = res.data.token;
            console.log('✅ Login Success (admin@dudung.com)');
        } catch (e) {
            console.log('❌ Failed.');
        }

        // Try Strategy 2: Common Admin
        if (!token) {
            try {
                console.log('🔐 Trying Login: admin@gmail.com');
                const res = await axios.post(`${API_URL}/auth/login`, {
                    email: 'admin@gmail.com',
                    password: '123456'
                });
                token = res.data.token;
                console.log('✅ Login Success (admin@gmail.com)');
            } catch (e) {
                console.log('❌ Failed.');
            }
        }

        // Try Strategy 3: Register New User (Might need manual promotion to Admin)
        if (!token) {
            console.log('👤 Registering fallback user: testadmin@dudung.com');
            try {
                const regRes = await axios.post(`${API_URL}/auth/register`, {
                    name: 'Test Admin',
                    email: 'testadmin@dudung.com',
                    password: 'password123',
                    confirmPassword: 'password123',
                    phone: '0990000000',
                    goals: 'Test'
                });
                token = regRes.data.token; // Usually register returns token
                console.log('✅ Registered & Logged in as testadmin');
                console.log('⚠️ NOTE: If this user is NOT admin, post might fail (403).');
            } catch (e) {
                if (e.response?.data?.message?.includes('Duplicate')) {
                    console.log('ℹ️ User exists, logging in...');
                    const loginRes = await axios.post(`${API_URL}/auth/login`, {
                        email: 'testadmin@dudung.com',
                        password: 'password123'
                    });
                    token = loginRes.data.token;
                    console.log('✅ Login Success (testadmin)');
                } else {
                    console.error('❌ Register failed:', e.message);
                }
            }
        }

        if (!token) {
            console.error('🔥 CRITICAL: Could not obtain any token. Aborting.');
            return;
        }

        // 3. Create Article
        console.log('📝 Creating Article with Image...');

        const imagePath = path.resolve('./backend/test-article.png');
        if (!fs.existsSync(imagePath)) {
            console.error('❌ Image not found at:', imagePath);
            return;
        }

        const form = new FormData();
        form.append('title', 'ดวงชะตาปี 2568: เจาะลึก 12 ราศี รับความปังตลอดปี');
        form.append('excerpt', 'เตรียมรับมือความเปลี่ยนแปลงครั้งใหญ่กับคำทำนายดวงชะตาปี 2568 พร้อมเคล็ดลับเสริมดวงให้ปังทะลุพิกัด!');

        // Rich Text Content
        const htmlContent = `
            <h2>🔮 ดวงชะตาภาพรวมปี 2568</h2>
            <p>ปี 2568 นี้ถือเป็นปีแห่งการเปลี่ยนแปลงและการเริ่มต้นใหม่ดาวพฤหัสบดีจะโคจรย้าย... (ทดสอบ Rich Text)</p>
            <h3>🔥 3 ราศีสุดปัง</h3>
            <ul>
                <li><strong>ราศีเมษ:</strong> รุ่งโรจน์</li>
                <li><strong>ราศีตุลย์:</strong> เสน่ห์แรง</li>
            </ul>
        `;

        form.append('content', htmlContent);
        form.append('category', 'astrology');
        form.append('tags', 'ดวง2568,ดูดวงแม่นๆ');
        form.append('isFeatured', 'true');
        form.append('isPublished', 'true');
        form.append('coverImage', fs.createReadStream(imagePath));

        const artRes = await axios.post(`${API_URL}/articles`, form, {
            headers: {
                ...form.getHeaders(),
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('✅ Article Initialized!');
        console.log('---------------------------------------------------');
        console.log('🎉 Article Created Successfully!');
        console.log('🆔 ID:', artRes.data.data._id);
        console.log('📌 Title:', artRes.data.data.title);
        console.log('---------------------------------------------------');

    } catch (err) {
        if (err.response?.status === 403 || err.response?.status === 401) {
            console.error('⛔ Permission Denied (403/401). User is likely not an Admin.');
            console.log('👉 Please promote "testadmin@dudung.com" to admin in your database and run again.');
        } else {
            console.error('❌ ERROR:', err.message);
            if (err.response) {
                console.error('Status:', err.response.status);
                // console.error('Data:', err.response.data);
            }
        }
    }
}

run();
