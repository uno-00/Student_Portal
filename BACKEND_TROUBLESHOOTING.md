# 🔧 Backend Troubleshooting Guide

## ✅ Backend Status Check

### 1. Check if Backend is Running
```powershell
# Check if port 5000 is in use
netstat -ano | findstr :5000

# Check Node.js processes
Get-Process -Name node -ErrorAction SilentlyContinue
```

### 2. Test Backend Health
```powershell
# Test health endpoint
Invoke-WebRequest -Uri http://localhost:5000/api/health -UseBasicParsing
```

### 3. Check MongoDB Connection
```powershell
# Check if MongoDB is running on port 27017
netstat -ano | findstr :27017
```

## 🚀 Starting the Backend

### Method 1: Using npm (Development with auto-reload)
```bash
cd backend
npm run dev
```

### Method 2: Using npm (Production)
```bash
cd backend
npm start
```

## ❌ Common Issues and Solutions

### Issue 1: Port 5000 Already in Use
**Error**: `EADDRINUSE: address already in use :::5000`

**Solution**:
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /F /PID <PID_NUMBER>

# Or change port in backend/.env
PORT=5001
```

### Issue 2: MongoDB Not Connected
**Error**: `MongoServerError: connect ECONNREFUSED`

**Solution**:
1. Start MongoDB:
   ```bash
   # If MongoDB is installed locally
   mongod
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

2. Check MongoDB connection string in `backend/.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017/student_portal
   ```

### Issue 3: Missing Dependencies
**Error**: `Cannot find module 'express'`

**Solution**:
```bash
cd backend
npm install
```

### Issue 4: Missing .env File
**Error**: Environment variables not loading

**Solution**:
1. Create `backend/.env` file:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/student_portal
   JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
   JWT_EXPIRE=7d
   FRONTEND_URL=http://localhost:5173
   ```

### Issue 5: Rate Limiting
**Error**: `Too many requests from this IP`

**Solution**:
- Wait 15 minutes for rate limit to reset
- Or restart the backend server
- Or adjust rate limit in `backend/server.js`:
  ```javascript
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Increase limit
  });
  ```

## 📋 Backend Startup Checklist

- [ ] MongoDB is running on port 27017
- [ ] `backend/.env` file exists with correct configuration
- [ ] Dependencies installed: `npm install` in backend folder
- [ ] Port 5000 is available
- [ ] Backend server started: `npm run dev` in backend folder

## 🔍 Verify Backend is Working

1. **Check Server Logs**: Look for:
   ```
   🚀 Server running on port 5000
   📊 Environment: development
   🌐 CORS enabled for: http://localhost:5173
   MongoDB Connected: localhost
   ```

2. **Test Health Endpoint**:
   ```powershell
   Invoke-WebRequest -Uri http://localhost:5000/api/health -UseBasicParsing
   ```
   Should return: `{"success":true,"message":"Student Portal API is running"}`

3. **Test from Browser**: Open `http://localhost:5000/api/health`

## 🛠️ Quick Restart Commands

```powershell
# Kill existing backend process
Get-Process -Name node | Where-Object {$_.Path -like "*backend*"} | Stop-Process -Force

# Or kill by port
$port = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
if ($port) { Stop-Process -Id $port.OwningProcess -Force }

# Start backend
cd backend
npm run dev
```

## 📞 Still Having Issues?

1. Check backend terminal for error messages
2. Verify MongoDB is running: `mongod` or Docker container
3. Check `backend/.env` file exists and has correct values
4. Try restarting both MongoDB and backend server
5. Check firewall isn't blocking port 5000

