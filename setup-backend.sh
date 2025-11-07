#!/bin/bash

echo "🚀 Setting up Student Portal Backend..."

# Create backend directory if it doesn't exist
mkdir -p backend
cd backend

echo "📦 Installing Node.js dependencies..."
npm install

echo "📦 Installing Laravel dependencies..."
cd ../laravel-backend
composer install

echo "🔧 Setting up environment files..."
# Copy environment example files
if [ ! -f backend/.env ]; then
    echo "Creating backend/.env file..."
    cat > backend/.env << EOF
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/student_portal
MONGODB_TEST_URI=mongodb://localhost:27017/student_portal_test

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d

# Email Configuration (for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=Student Portal <noreply@studentportal.com>

# CORS Configuration
FRONTEND_URL=http://localhost:5174

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
EOF
fi

if [ ! -f laravel-backend/.env ]; then
    echo "Creating laravel-backend/.env file..."
    cp laravel-backend/.env.example laravel-backend/.env
fi

echo "📁 Creating upload directories..."
mkdir -p backend/uploads
mkdir -p laravel-backend/storage/app/public

echo "🔑 Generating Laravel application key..."
cd laravel-backend
php artisan key:generate

echo "✅ Backend setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Start MongoDB: mongod"
echo "2. Start Node.js backend: cd backend && npm run dev"
echo "3. Start Laravel backend: cd laravel-backend && php artisan serve"
echo "4. Start frontend: npm run dev"
echo ""
echo "🌐 URLs:"
echo "- Frontend: http://localhost:5174"
echo "- Node.js API: http://localhost:5000"
echo "- Laravel API: http://localhost:8000"
echo ""
echo "📚 Documentation:"
echo "- Node.js API docs: http://localhost:5000/api/health"
echo "- Laravel API docs: http://localhost:8000/api"
