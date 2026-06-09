# 🏢 HR System with ZKTeco Fingerprint Scanner Integration

ระบบ HR สำหรับจัดการข้อมูลพนักงานและการลงเวลาทำงาน รองรับการเชื่อมต่อเครื่องสแกนนิ้ว ZKTeco ผ่าน LAN

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)

## ✨ Features

- **📊 Dashboard** — ภาพรวมข้อมูลพนักงาน การเข้างาน การลา
- **👥 Employee Management** — เพิ่ม/แก้ไข/ลบ ข้อมูลพนักงาน (CRUD)
- **🕐 Attendance** — บันทึกเวลาเข้า-ออกงาน ซิงค์จากเครื่อง ZKTeco
- **📅 Leave Management** — ระบบขอลา อนุมัติ/ปฏิเสธ
- **🔌 ZKTeco Integration** — ตั้งค่าและเชื่อมต่อเครื่องสแกนนิ้วจากหน้าเว็บ
- **🔄 Real-time Sync** — ดึงข้อมูลจากเครื่องสแกนเข้า Database ได้ทันที

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Database | SQLite3 |
| Scanner | node-zklib (ZKTeco SDK) |
| Icons | Lucide React |

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or later)

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/hr-system.git
cd hr-system

# Install Backend dependencies
cd backend
npm install

# Install Frontend dependencies
cd ../frontend
npm install
```

### Running the Application

**Terminal 1 — Backend:**
```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# App runs on http://localhost:5173
```

## 🔌 ZKTeco Scanner Setup

1. เปิดแอปที่ `http://localhost:5173`
2. คลิกที่ **"ตั้งค่าเครื่องสแกน"** ที่ Sidebar ด้านล่าง
3. กรอก **IP Address** ของเครื่อง ZKTeco (ดูได้จาก Menu → Comm. → Ethernet บนเครื่อง)
4. กด **"ทดสอบเชื่อมต่อ"** เพื่อตรวจสอบ
5. เมื่อเชื่อมต่อสำเร็จ กด **"ซิงค์ข้อมูลเลย"** เพื่อดึงข้อมูลการสแกนเข้าระบบ

## 📁 Project Structure

```
hr-system/
├── backend/
│   ├── server.js          # Express API server
│   ├── db.js              # SQLite database setup
│   ├── zkteco-service.js  # ZKTeco device connection service
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   └── components/
│   │       ├── Dashboard.jsx
│   │       ├── Sidebar.jsx
│   │       ├── Employees.jsx
│   │       ├── Attendance.jsx
│   │       ├── Leaves.jsx
│   │       └── Settings.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

## 📝 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees` | List all employees |
| POST | `/api/employees` | Add new employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |
| GET | `/api/attendance` | List attendance records |
| POST | `/api/attendance/scan` | Log a scan |
| GET | `/api/leaves` | List leave requests |
| POST | `/api/leaves` | Submit leave request |
| PUT | `/api/leaves/:id/status` | Approve/Reject leave |
| GET | `/api/zkteco/config` | Get scanner config |
| PUT | `/api/zkteco/config` | Update scanner config |
| POST | `/api/zkteco/test` | Test scanner connection |
| POST | `/api/zkteco/sync` | Sync data from scanner |
| GET | `/api/dashboard/stats` | Get dashboard statistics |

## 📄 License

MIT
