
import fs from 'fs';
import path from 'path';

try {
    const envPath = path.join('/srv/duduang/backend', '.env');
    const data = fs.readFileSync(envPath, 'utf8');
    console.log('--- ENV START ---');
    console.log(data);
    console.log('--- ENV END ---');
} catch (err) {
    console.error('Error reading .env:', err);
}
