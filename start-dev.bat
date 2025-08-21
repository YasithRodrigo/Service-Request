@echo off
echo Starting SR Dashboard Development Environment...
echo.

echo Checking Node.js version...
node --version
npm --version
echo.

echo Installing dependencies if needed...
if not exist "node_modules" npm install
echo.

echo Starting backend server...
start cmd /k "cd server && npm install && npm run dev"

echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo Starting frontend server...
start cmd /k "cd client && npm install && npm start"

echo.
echo ✅ Development servers starting...
echo ✅ Backend: http://localhost:5000
echo ✅ Frontend: http://localhost:3000
echo.
echo Press any key to exit...
pause >nul