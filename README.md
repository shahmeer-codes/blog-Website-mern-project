# 🚀 Modern MERN Stack Blog Platform

A premium, full-stack blog management system built with the MERN (MongoDB, Express, React, Node.js) stack. This platform features a high-end UI, rich text editing, role-based access control, and a comprehensive admin dashboard.

![Banner](https://img.shields.io/badge/Status-Project_Complete-brightgreen?style=for-the-badge)
![MERN](https://img.shields.io/badge/Stack-MERN-blue?style=for-the-badge)
![UI](https://img.shields.io/badge/UI-Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss)

---

## ✨ Features

### 👤 For Users
- **Dynamic Content:** Browse, search, and read various blog posts with rich formatting.
- **Authentication:** Secure login and registration with JWT-based sessions.
- **User Dashboard:** Manage profile and personalized settings.
- **Interactive UI:** Glassmorphic design with smooth micro-animations and dark mode support.

### 🛠 For Admins
- **Comprehensive Dashboard:** Data-rich analytics visualized through interactive charts (Recharts).
- **Blog Management (CRUD):** Complete control over creating, editing, and deleting blog posts.
- **Rich Text Editor:** Seamless content creation with Jodit React editor supporting images and formatting.
- **User Management:** Oversee platform users and roles.
- **Notification System:** Real-time feedback and state management via Redux.

---

## 🛠 Tech Stack

### Frontend
- **Framework:** React 19 (Vite)
- **State Management:** Redux Toolkit
- **Styling:** Tailwind CSS (Modern Glassmorphism Design)
- **Icons:** Lucide React
- **Charts:** Recharts
- **Rich Text Editor:** Jodit React
- **Notifications:** React Hot Toast

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Auth:** JSON Web Tokens (JWT) & Bcrypt
- **File Uploads:** Multer & ImageKit.io Integration
- **Mail:** Nodemailer for automated emails

---

## 📦 Installation & Setup

### Prerequisites
- Node.js installed
- MongoDB (Local or Atlas)
- ImageKit.io Account (for media storage)

### Step 1: Clone the repository
```bash
git clone https://github.com/shahmeer-codes/blog-Website-mern-project.git
cd blog-Website-mern-project
```

### Step 2: Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` directory:
```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=your_url_endpoint
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```
Run the backend:
```bash
npm run dev
```

### Step 3: Frontend Setup
```bash
cd ../frontend
npm install
```
Create a `.env` file in the `frontend` directory:
```env
VITE_API_BASE_URL=http://localhost:3000/api
```
Run the frontend:
```bash
npm run dev
```

---

## 📂 Project Structure

```text
├── backend/
│   ├── config/         # Database & App configurations
│   ├── controller/     # Logic for API routes
│   ├── middleware/     # Auth & Error middlewares
│   ├── model/          # Mongoose Schemas
│   ├── routes/         # Express Route definitions
│   ├── utilities/      # Helper functions (Seeding, etc)
│   └── server.js       # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # View components (Home, Blog, Admin)
│   │   ├── store/      # Redux state slices
│   │   └── App.jsx     # Route handling
│   └── index.html      # Entry HTML
└── README.md
```

---

## 🛡 API Endpoints (Summary)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/user/register` | User Registration |
| POST | `/api/user/login` | User Authentication |
| GET | `/api/blog/all` | Fetch all blogs |
| POST | `/api/admin/blog/create` | Create a new blog (Admin) |
| DELETE| `/api/admin/blog/:id` | Delete a blog (Admin) |

---

## 🤝 Contributing
1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License
Distributed under the ISC License.

---
Developed by **Shahmeer Codes** 🚀
