import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Specialty from '../src/models/Specialty.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load env vars
dotenv.config({ path: join(__dirname, '../.env') });

const specialtiesData = [
    // โหราศาสตร์
    { name: 'โหราศาสตร์ไทย', category: 'โหราศาสตร์' },
    { name: 'โหราศาสตร์จีน (ดวงจีน)', category: 'โหราศาสตร์' },
    { name: 'โหราศาสตร์ตะวันตก', category: 'โหราศาสตร์' },
    { name: 'ยูเรเนียน', category: 'โหราศาสตร์' },
    { name: 'โหราศาสตร์อินเดีย', category: 'โหราศาสตร์' },
    { name: 'โหราศาสตร์พม่า', category: 'โหราศาสตร์' },

    // ไพ่ & เครื่องมือทำนาย
    { name: 'ไพ่ทาโรต์', category: 'ไพ่ & เครื่องมือทำนาย' },
    { name: 'ไพ่โอราเคิล', category: 'ไพ่ & เครื่องมือทำนาย' },
    { name: 'ไพ่ Lenormand', category: 'ไพ่ & เครื่องมือทำนาย' },
    { name: 'ไพ่ยิปซี', category: 'ไพ่ & เครื่องมือทำนาย' },
    { name: 'อี้จิง', category: 'ไพ่ & เครื่องมือทำนาย' },
    { name: 'รูน', category: 'ไพ่ & เครื่องมือทำนาย' },
    { name: 'ไพ่พรหมญาณ', category: 'ไพ่ & เครื่องมือทำนาย' },
    { name: 'ไพ่ไทย', category: 'ไพ่ & เครื่องมือทำนาย' },
    { name: 'ไพ่ป๊อก', category: 'ไพ่ & เครื่องมือทำนาย' },

    // โหงวเฮ้ง & ลายมือ
    { name: 'โหงวเฮ้ง', category: 'โหงวเฮ้ง & ลายมือ' },
    { name: 'ลายมือ', category: 'โหงวเฮ้ง & ลายมือ' },

    // พลังจิต / จิตสัมผัส
    { name: 'ญาณทิพย์ / จิตสัมผัส', category: 'พลังจิต / จิตสัมผัส' },
    { name: 'การสื่อสารเทพ / สิ่งศักดิ์สิทธิ์', category: 'พลังจิต / จิตสัมผัส' },

    // ฮวงจุ้ย & ภูมิพลัง
    { name: 'ฮวงจุ้ยบ้าน / ที่อยู่อาศัย', category: 'ฮวงจุ้ย & ภูมิพลัง' },
    { name: 'ฮวงจุ้ยร้านค้า / ธุรกิจ', category: 'ฮวงจุ้ย & ภูมิพลัง' },
    { name: 'ฮวงจุ้ยที่ดิน / ทำเล', category: 'ฮวงจุ้ย & ภูมิพลัง' },

    // เลขศาสตร์ & สัญลักษณ์
    { name: 'วิเคราะห์ชื่อ', category: 'เลขศาสตร์ & สัญลักษณ์' },
    { name: 'ตั้งชื่อบุคคล', category: 'เลขศาสตร์ & สัญลักษณ์' },
    { name: 'ตั้งชื่อบริษัท / แบรนด์ / โลโก้', category: 'เลขศาสตร์ & สัญลักษณ์' },
    { name: 'เบอร์โทรศัพท์', category: 'เลขศาสตร์ & สัญลักษณ์' },
    { name: 'ทะเบียนรถ', category: 'เลขศาสตร์ & สัญลักษณ์' },
    { name: 'บ้าน / ห้อง / เลขที่', category: 'เลขศาสตร์ & สัญลักษณ์' },

    // ฤกษ์ & มงคล
    { name: 'ฤกษ์แต่งงาน', category: 'ฤกษ์ & มงคล' },
    { name: 'ฤกษ์ขึ้นบ้านใหม่', category: 'ฤกษ์ & มงคล' },
    { name: 'ฤกษ์ออกรถ', category: 'ฤกษ์ & มงคล' },
    { name: 'ฤกษ์เปิดกิจการ / เซ็นสัญญา', category: 'ฤกษ์ & มงคล' },

    // พิธีกรรม & ความเชื่อไทย
    { name: 'แก้เคล็ด', category: 'พิธีกรรม & ความเชื่อไทย' },
    { name: 'เสริมดวง', category: 'พิธีกรรม & ความเชื่อไทย' },
    { name: 'บน–แก้บน', category: 'พิธีกรรม & ความเชื่อไทย' }
];

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing (Optional: Uncomment if you want to reset)
        // await Specialty.deleteMany({});
        // console.log('Deleted all specialties');

        for (const item of specialtiesData) {
            await Specialty.findOneAndUpdate(
                { name: item.name }, // Find by name
                { ...item, isActive: true }, // Update detail
                { upsert: true, new: true, setDefaultsOnInsert: true } // Create if not exists
            );
            console.log(`Updated/Created: ${item.name}`);
        }

        console.log('✅ Seeding completed');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seed();
