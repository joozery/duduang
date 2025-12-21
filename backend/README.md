# Fortune Telling Platform - Backend API

Backend API สำหรับระบบดูดวงออนไลน์

## 🚀 เริ่มต้นใช้งาน

### ติดตั้ง Dependencies

```bash
cd backend
npm install
```

### ตั้งค่า Environment Variables

ไฟล์ `.env` ถูกสร้างไว้แล้ว พร้อมการตั้งค่า MongoDB

### เพิ่มข้อมูลทดสอบ

```bash
npm run seed
```

### รันเซิร์ฟเวอร์

```bash
# Development mode
npm run dev

# Production mode
npm start
```

เซิร์ฟเวอร์จะรันที่ `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - สมัครสมาชิก
- `POST /api/auth/login` - เข้าสู่ระบบ
- `GET /api/auth/me` - ดูข้อมูลผู้ใช้ปัจจุบัน (Protected)

### Users
- `GET /api/users` - ดูผู้ใช้ทั้งหมด (Admin only)
- `GET /api/users/:id` - ดูข้อมูลผู้ใช้
- `PUT /api/users/:id` - อัปเดตข้อมูลผู้ใช้
- `DELETE /api/users/:id` - ลบผู้ใช้ (Admin only)

### Advisors
- `GET /api/advisors` - ดูหมอดูทั้งหมด
- `GET /api/advisors/:id` - ดูข้อมูลหมอดู

### Bookings
- `GET /api/bookings` - ดูการจองทั้งหมด (Protected)
- `POST /api/bookings` - สร้างการจอง (Protected)
- `GET /api/bookings/:id` - ดูข้อมูลการจอง (Protected)
- `PUT /api/bookings/:id` - อัปเดตการจอง (Protected)

### Reviews
- `GET /api/reviews` - ดูรีวิวทั้งหมด
- `POST /api/reviews` - สร้างรีวิว

### Articles
- `GET /api/articles` - ดูบทความทั้งหมด
- `GET /api/articles/:id` - ดูบทความ

## 🔐 ข้อมูลเข้าสู่ระบบทดสอบ

หลังจากรัน `npm run seed`:

**Admin:**
- Email: `admin@example.com`
- Password: `admin123`

**User:**
- Email: `user1@example.com`
- Password: `password123`

**Advisor:**
- Email: `advisor1@example.com`
- Password: `password123`

## 🛠️ เทคโนโลยีที่ใช้

- **Node.js** - Runtime
- **Express** - Web Framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password Hashing

## 📁 โครงสร้างโปรเจค

```
backend/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   └── auth.controller.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Advisor.model.js
│   │   └── Booking.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── advisor.routes.js
│   │   ├── booking.routes.js
│   │   ├── review.routes.js
│   │   └── article.routes.js
│   ├── scripts/
│   │   └── seed.js
│   └── server.js
├── .env
├── .gitignore
└── package.json
```

## 📝 หมายเหตุ

- เซิร์ฟเวอร์รันบนพอร์ต 5000
- CORS เปิดให้ `http://localhost:5173` (Frontend)
- JWT Token หมดอายุใน 7 วัน
