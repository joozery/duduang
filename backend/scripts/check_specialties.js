import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Specialty from '../src/models/Specialty.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../.env') });

const check = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const count = await Specialty.countDocuments();
        const items = await Specialty.find({}, 'name category');

        console.log(`Total Specialities: ${count}`);
        console.log('--- Items ---');
        items.forEach(i => console.log(`[${i.category}] ${i.name}`));

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

check();
