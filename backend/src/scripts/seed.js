import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.model.js';
import Advisor from '../models/Advisor.model.js';
import connectDB from '../config/database.js';

dotenv.config();

const seedData = async () => {
    try {
        await connectDB();

        // Clear existing data
        await User.deleteMany();
        await Advisor.deleteMany();

        console.log('🗑️  Cleared existing data');

        // Create Admin
        const admin = await User.create({
            name: 'Admin',
            email: 'admin@example.com',
            password: 'admin123',
            role: 'admin',
            credits: 10000
        });

        console.log('✅ Admin created');

        // Create Test Users
        const users = await User.create([
            {
                name: 'สมชาย ใจดี',
                email: 'user1@example.com',
                password: 'password123',
                role: 'user',
                credits: 500
            },
            {
                name: 'สมหญิง รักดี',
                email: 'user2@example.com',
                password: 'password123',
                role: 'user',
                credits: 1000
            }
        ]);

        console.log('✅ Test users created');

        // Create Advisor Users
        const advisorUsers = await User.create([
            {
                name: 'พิมพ์ใจ โหราศาสตร์',
                email: 'advisor1@example.com',
                password: 'password123',
                role: 'advisor'
            },
            {
                name: 'มายา ไพ่ยิปซี',
                email: 'advisor2@example.com',
                password: 'password123',
                role: 'advisor'
            },
            {
                name: 'อภิชิต เลขศาสตร์',
                email: 'advisor3@example.com',
                password: 'password123',
                role: 'advisor'
            }
        ]);

        console.log('✅ Advisor users created');

        // Create Advisors
        const advisors = await Advisor.create([
            {
                user: advisorUsers[0]._id,
                displayName: 'พิมพ์ใจ',
                specialties: ['โหราศาสตร์', 'ดูดวงความรัก'],
                description: 'ผู้เชี่ยวชาญด้านโหราศาสตร์ไทย มีประสบการณ์กว่า 15 ปี',
                experience: 15,
                rating: 4.9,
                totalReviews: 88,
                pricePerSession: 200,
                promotionalPrice: 89,
                isOnline: true,
                isVerified: true,
                isHot: true,
                contactMethods: {
                    chat: true,
                    phone: true,
                    video: true
                }
            },
            {
                user: advisorUsers[1]._id,
                displayName: 'มายา',
                specialties: ['ไพ่ยิปซี', 'ดูดวงความรัก'],
                description: 'ผู้เชี่ยวชาญด้านไพ่ยิปซี อ่านไพ่แม่นยำ',
                experience: 10,
                rating: 4.9,
                totalReviews: 30,
                pricePerSession: 150,
                promotionalPrice: 101,
                isOnline: true,
                isVerified: true,
                isHot: false,
                contactMethods: {
                    chat: true,
                    phone: false,
                    video: true
                }
            },
            {
                user: advisorUsers[2]._id,
                displayName: 'อภิชิต',
                specialties: ['เลขศาสตร์', 'ฮวงจุ้ย'],
                description: 'ผู้เชี่ยวชาญด้านเลขศาสตร์และฮวงจุ้ย',
                experience: 8,
                rating: 4.8,
                totalReviews: 45,
                pricePerSession: 180,
                isOnline: false,
                isVerified: true,
                isHot: false,
                contactMethods: {
                    chat: true,
                    phone: true,
                    video: false
                }
            }
        ]);

        console.log('✅ Advisors created');

        console.log('\n🎉 Seed data created successfully!');
        console.log('\n📝 Login Credentials:');
        console.log('Admin: admin@example.com / admin123');
        console.log('User: user1@example.com / password123');
        console.log('Advisor: advisor1@example.com / password123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

seedData();
