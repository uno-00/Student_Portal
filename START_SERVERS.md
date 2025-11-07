# 🚀 Quick Start Guide

## Starting the Application

### 1. Start Backend Server
```bash
cd backend
npm run dev
```
Backend will run on: **http://localhost:5000**

### 2. Start Frontend Server
```bash
npm run dev
```
Frontend will run on: **http://localhost:5173** (or next available port)

### 3. Verify MongoDB is Running
Make sure MongoDB is running on port 27017:
```bash
# Check if MongoDB is running
mongod
# Or using Docker:
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## ✅ Test Accounts

### Admin Account
- **Email**: `admin@example.com`
- **Password**: `admin123`
- **Status**: Active

### Student Account (Approved)
- **Email**: `student@example.com`
- **Password**: `password`
- **Status**: Approved (can login)

### Student Account (Pending)
- **Email**: `pending@example.com`
- **Password**: `password`
- **Status**: Pending (cannot login until approved)

## 🔧 Troubleshooting

### Port Already in Use
If you get "EADDRINUSE" error:
```bash
# Windows PowerShell
netstat -ano | findstr :5000
taskkill /F /PID <PID_NUMBER>

# Or change port in backend/.env
PORT=5001
```

### CORS Errors
- Backend CORS is configured to allow all localhost ports in development
- If you see CORS errors, make sure backend is running on port 5000

### MongoDB Connection Issues
- Check MongoDB is running: `mongod`
- Verify connection string in `backend/.env`: `MONGODB_URI=mongodb://localhost:27017/student_portal`

### Create Test Accounts
If test accounts don't exist:
```bash
cd backend
npm run seed
```

## 📝 Current Status

✅ Backend server running on port 5000
✅ Frontend server running (ports 5173-5177)
✅ CORS configured for all localhost ports
✅ Student registration fixed
✅ Error handling improved
✅ Test accounts available

## 🌐 Access Points

- **Frontend**: http://localhost:5173 (or 5174, 5175, 5176, 5177)
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

## 📚 API Endpoints

- **Student Registration**: POST `/api/auth/student/register`
- **Student Login**: POST `/api/auth/student/login`
- **Admin Login**: POST `/api/auth/admin/login`
- **Get Students**: GET `/api/students` (Admin only)
- **Get Grades**: GET `/api/grades` (Published only for students)
- **Create Grade**: POST `/api/grades` (Admin only)
- **Publish Grade**: PUT `/api/grades/:id/publish` (Admin only)

