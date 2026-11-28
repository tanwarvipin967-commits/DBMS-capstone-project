# Smart Library and Book Circulation Management System

Advanced MERN-style project using MongoDB (not SQL), Express, React + Vite, Node.js and Mongoose.

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## 1. Start MongoDB
For local MongoDB, make sure the MongoDB service is running. The backend defaults to:
`mongodb://127.0.0.1:27017/smart_library`

## 2. Backend
```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```
Default demo login:
- Email: `admin@smartlibrary.com`
- Password: `Admin@123`

Backend: http://localhost:5000
Health check: http://localhost:5000/api/health

## 3. Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL (normally http://localhost:5173).

## Important
- Change `JWT_SECRET` in `backend/.env` before using outside a local demo.
- This is a working academic starter with authentication, dashboard, book/member management, book issue/return, reservation and fine records.
- MongoDB does not use SQL scripts. Database creation is handled by Mongoose models and the seed script. MongoDB collections and references are documented in `docs/DATABASE_DESIGN.md`.