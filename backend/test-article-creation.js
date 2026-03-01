
import axios from 'axios';

const API_URL = 'http://localhost:5008/api';

async function testArticleCreation() {
    try {
        console.log('1. Logging in as Admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@example.com',
            password: 'admin123'
        });

        const token = loginRes.data.token;
        console.log('✅ Login successful. Token received.');

        console.log('2. Creating a test article...');

        // We need FormData for the article creation because it expects 'multipart/form-data'
        // In Node.js, we can use the 'form-data' library or just send JSON if the backend supports it,
        // BUT the route uses 'uploadSingle(\'coverImage\')' which implies multer.
        // Multer usually expects multipart/form-data.
        // However, if we don't send a file, maybe it accepts text fields?
        // Let's try using 'form-data' library if available, strictly simulating the frontend.

        // Dynamic import for form-data if it's not standard in newer node or just fallback to simple object if checking logic permits.
        // Checking package.json... I remember seeing 'axios' but not 'form-data' in backend/package.json?
        // Let's check backend/package.json again.

        // Actually, simple JSON might fail if multer is strictly expecting multipart.
        // Let's try constructing a boundary manually or avoid file upload for now to see if it works without image.

        const articleData = {
            title: 'Test Article from Script ' + new Date().toISOString(),
            excerpt: 'This is a test article created via script to verify API.',
            content: '<p>This is the content of the test article.</p>',
            category: 'โหราศาสตร์',
            tags: 'test, api',
            isPublished: true,
            isFeatured: false
        };

        // Note: axios with FormData in Node requires 'form-data' package.
        // Let's assume we can try sending as JSON first to see if it processes the text fields at least,
        // or if it fails due to content-type.
        // The frontend sends FormData.

        // Let's try to grab 'form-data' from node_modules if it exists (it is in root package.json usually or backend).
        // Backend package.json has "multer", so it receives it.
        // Root package.json has "form-data".

        const { default: FormData } = await import('form-data');

        const form = new FormData();
        Object.keys(articleData).forEach(key => form.append(key, String(articleData[key])));

        const createRes = await axios.post(`${API_URL}/articles`, form, {
            headers: {
                'Authorization': `Bearer ${token}`,
                ...form.getHeaders()
            }
        });

        console.log('✅ Article created successfully!');
        console.log('Response:', createRes.data);

    } catch (error) {
        console.error('❌ Error:', error.response ? error.response.data : error.message);
    }
}

testArticleCreation();
