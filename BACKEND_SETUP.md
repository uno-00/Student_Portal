# Student Portal Backend Setup

This document provides instructions for setting up the backend infrastructure for the Student Portal application.

## 🏗️ Architecture Overview

The backend consists of two main components:

1. **Node.js + Express + MongoDB** - Primary API server
2. **Laravel Framework** - Secondary API server with additional features

## 📋 Prerequisites

Before setting up the backend, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)
- **MongoDB** (v5 or higher)
- **PHP** (v8.1 or higher)
- **Composer** (PHP dependency manager)
- **Git**

## 🚀 Quick Setup

### Option 1: Automated Setup (Recommended)

Run the setup script for your operating system:

**Windows:**
```bash
setup-backend.bat
```

**Linux/macOS:**
```bash
./setup-backend.sh
```

### Option 2: Manual Setup

#### 1. Node.js Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit environment variables
# Update MONGODB_URI, JWT_SECRET, etc.

# Start the server
npm run dev
```

#### 2. Laravel Backend Setup

```bash
# Navigate to Laravel directory
cd laravel-backend

# Install dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Configure database (if using MySQL/PostgreSQL)
php artisan migrate

# Start the server
php artisan serve
```

#### 3. MongoDB Setup

```bash
# Start MongoDB service
mongod

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## 🔧 Configuration

### Environment Variables

#### Node.js Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/student_portal
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5174
```

#### Laravel Backend (.env)
```env
APP_NAME="Student Portal"
APP_ENV=local
APP_KEY=base64:your_generated_key
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mongodb
DB_HOST=127.0.0.1
DB_PORT=27017
DB_DATABASE=student_portal
```

## 📚 API Documentation

### Node.js API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/health` | Health check | No |
| POST | `/api/auth/student/register` | Student registration | No |
| POST | `/api/auth/student/login` | Student login | No |
| POST | `/api/auth/admin/login` | Admin login | No |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/auth/logout` | Logout | Yes |
| GET | `/api/students` | Get all students | Admin |
| GET | `/api/students/:id` | Get student by ID | Yes |
| PUT | `/api/students/:id/approve` | Approve student | Admin |
| PUT | `/api/students/:id/reject` | Reject student | Admin |
| GET | `/api/grades` | Get grades | Yes |
| POST | `/api/grades` | Create grade | Admin |
| PUT | `/api/grades/:id/publish` | Publish grade | Admin |
| GET | `/api/notifications` | Get notifications | Yes |
| POST | `/api/notifications` | Create notification | Admin |
| PUT | `/api/notifications/:id/send` | Send notification | Admin |

### Laravel API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/health` | Health check | No |
| POST | `/api/auth/student/register` | Student registration | No |
| POST | `/api/auth/student/login` | Student login | No |
| POST | `/api/auth/admin/login` | Admin login | No |
| GET | `/api/auth/me` | Get current user | Yes |

## 🔐 Authentication

The backend uses JWT (JSON Web Tokens) for authentication:

1. **Login**: Send credentials to `/api/auth/login`
2. **Token**: Receive JWT token in response
3. **Authorization**: Include token in `Authorization: Bearer <token>` header
4. **Logout**: Call `/api/auth/logout` to invalidate token

## 📊 Database Models

### Student Model
```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  studentId: String (auto-generated),
  phone: String,
  dateOfBirth: Date,
  address: Object,
  profileImage: String,
  status: String (pending/approved/rejected),
  enrollmentDate: Date,
  lastLogin: Date,
  isActive: Boolean
}
```

### Grade Model
```javascript
{
  student: ObjectId (ref: Student),
  subject: String,
  semester: String,
  year: Number,
  grades: {
    prelim: Number,
    midterm: Number,
    final: Number
  },
  finalGrade: Number (calculated),
  gpa: Number (calculated),
  status: String (draft/published),
  instructor: String,
  courseCode: String,
  credits: Number,
  uploadedBy: ObjectId (ref: Admin)
}
```

### Notification Model
```javascript
{
  title: String,
  message: String,
  type: String,
  priority: String,
  recipients: String,
  sentBy: ObjectId (ref: Admin),
  status: String (draft/sent),
  sentDate: Date,
  readCount: Number,
  totalRecipients: Number
}
```

## 🧪 Testing

### Test the API

```bash
# Health check
curl http://localhost:5000/api/health

# Student registration
curl -X POST http://localhost:5000/api/auth/student/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","password":"password123"}'

# Student login
curl -X POST http://localhost:5000/api/auth/student/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

## 🚨 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running: `mongod`
   - Check connection string in `.env`
   - Verify MongoDB is accessible on port 27017

2. **JWT Token Error**
   - Check JWT_SECRET in `.env`
   - Ensure token is included in Authorization header
   - Verify token hasn't expired

3. **CORS Error**
   - Update FRONTEND_URL in `.env`
   - Check CORS configuration in server.js

4. **Port Already in Use**
   - Change PORT in `.env`
   - Kill existing process: `lsof -ti:5000 | xargs kill`

### Logs and Debugging

```bash
# Node.js backend logs
cd backend && npm run dev

# Laravel backend logs
cd laravel-backend && php artisan serve

# MongoDB logs
mongod --logpath /var/log/mongodb/mongod.log
```

## 🔄 Development Workflow

1. **Start MongoDB**: `mongod`
2. **Start Node.js API**: `cd backend && npm run dev`
3. **Start Laravel API**: `cd laravel-backend && php artisan serve`
4. **Start Frontend**: `npm run dev`
5. **Test Integration**: Visit http://localhost:5174

## 📈 Performance Optimization

- **Database Indexing**: Add indexes for frequently queried fields
- **Caching**: Implement Redis for session storage
- **Rate Limiting**: Configure rate limits for API endpoints
- **Compression**: Enable gzip compression
- **CDN**: Use CDN for static assets

## 🔒 Security Considerations

- **HTTPS**: Use HTTPS in production
- **Environment Variables**: Never commit `.env` files
- **JWT Secret**: Use strong, unique JWT secrets
- **Input Validation**: Validate all input data
- **SQL Injection**: Use parameterized queries
- **CORS**: Configure CORS properly
- **Rate Limiting**: Implement rate limiting

## 📞 Support

For issues and questions:

1. Check the troubleshooting section
2. Review the API documentation
3. Check server logs for errors
4. Verify environment configuration

## 🎯 Next Steps

After successful setup:

1. **Test API endpoints** using Postman or curl
2. **Connect frontend** to backend APIs
3. **Implement authentication** in frontend
4. **Add data validation** and error handling
5. **Deploy to production** environment
