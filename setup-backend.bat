@echo off
echo 🚀 Setting up Student Portal Backend...

REM Create backend directory if it doesn't exist
if not exist backend mkdir backend
cd backend

echo 📦 Installing Node.js dependencies...
call npm install

echo 📦 Installing Laravel dependencies...
cd ..\laravel-backend
call composer install

echo 🔧 Setting up environment files...
REM Copy environment example files
if not exist backend\.env (
    echo Creating backend\.env file...
    (
        echo # Server Configuration
        echo PORT=5000
        echo NODE_ENV=development
        echo.
        echo # MongoDB Configuration
        echo MONGODB_URI=mongodb://localhost:27017/student_portal
        echo MONGODB_TEST_URI=mongodb://localhost:27017/student_portal_test
        echo.
        echo # JWT Configuration
        echo JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
        echo JWT_EXPIRE=7d
        echo.
        echo # Email Configuration ^(for notifications^)
        echo EMAIL_HOST=smtp.gmail.com
        echo EMAIL_PORT=587
        echo EMAIL_USER=your_email@gmail.com
        echo EMAIL_PASS=your_app_password
        echo EMAIL_FROM=Student Portal ^<noreply@studentportal.com^>
        echo.
        echo # CORS Configuration
        echo FRONTEND_URL=http://localhost:5174
        echo.
        echo # File Upload Configuration
        echo MAX_FILE_SIZE=5242880
        echo UPLOAD_PATH=./uploads
    ) > backend\.env
)

if not exist laravel-backend\.env (
    echo Creating laravel-backend\.env file...
    copy laravel-backend\.env.example laravel-backend\.env
)

echo 📁 Creating upload directories...
if not exist backend\uploads mkdir backend\uploads
if not exist laravel-backend\storage\app\public mkdir laravel-backend\storage\app\public

echo 🔑 Generating Laravel application key...
cd laravel-backend
call php artisan key:generate

echo ✅ Backend setup complete!
echo.
echo 📋 Next steps:
echo 1. Start MongoDB: mongod
echo 2. Start Node.js backend: cd backend && npm run dev
echo 3. Start Laravel backend: cd laravel-backend && php artisan serve
echo 4. Start frontend: npm run dev
echo.
echo 🌐 URLs:
echo - Frontend: http://localhost:5174
echo - Node.js API: http://localhost:5000
echo - Laravel API: http://localhost:8000
echo.
echo 📚 Documentation:
echo - Node.js API docs: http://localhost:5000/api/health
echo - Laravel API docs: http://localhost:8000/api

pause
