@echo off
SET JWT_SECRET=bb177f8f564c24261fa044207bc0f33d4f66bd73db20353e69afeab6ac0799755c1552efd121a20eec11507d26e2d709a9d25fb2f049850f0b288a62d0c9188d
SET JWT_REFRESH_SECRET=3379b49a27369821ce60846b0861d303a2bb6fd3e68dc5b9e7abc0f7698236eef5cd419cd336040dfeec088babc0611503378d7b91632c4d96ec4e87c66fe20f
SET NODE_ENV=development
SET DB_HOST=localhost
SET DB_PORT=5432
SET DB_USERNAME=postgres
SET DB_PASSWORD=P@ssw0rd123
SET DB_DATABASE=ims_db
SET CORS_ORIGINS=http://localhost:5173
REM SET REDIS_URL=redis://localhost:6379

echo ============================================
echo   IMS Platform - Starting All Services
echo ============================================

echo Cleaning up ports 3000 and 5173...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000 "') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173 "') do taskkill /PID %%a /F >nul 2>&1

echo Starting Backend (port 3000)...
cd /d "D:\Systems\ISO Systems\ims-platform\backend"
start /B "IMS-Backend" cmd /c "node dist\apps\api\apps\api\src\main.js > backend.log 2>&1"
timeout /t 8 /nobreak >nul

echo Starting Frontend (port 5173)...
cd /d "D:\Systems\ISO Systems\ims-platform\frontend"
start /B "IMS-Frontend" cmd /c "npx vite --host 0.0.0.0 --port 5173 > frontend.log 2>&1"
timeout /t 5 /nobreak >nul

echo ============================================
echo  Backend:  http://localhost:3000
echo  Swagger:  http://localhost:3000/api/docs
echo  Frontend: http://localhost:5173
echo ============================================
