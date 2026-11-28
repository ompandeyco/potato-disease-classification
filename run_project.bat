@echo off
echo ========================================================
echo   Starting Potato Disease Classification Project
echo ========================================================
echo.
echo [1/2] Launching FastAPI Backend on http://localhost:8000 ...
start "Potato Disease API (FastAPI)" cmd /k ".\.venv\Scripts\python.exe -m uvicorn main:app --app-dir api --reload --host 0.0.0.0 --port 8000"

echo [2/2] Launching React Frontend on http://localhost:3000 ...
start "Potato Disease Frontend (React)" cmd /k "cd frontend && set HOST=localhost&& set PORT=3000&& npm start"

echo.
echo ========================================================
echo Both servers have been launched in separate windows!
echo   - Backend:  http://localhost:8000
echo   - Frontend: http://localhost:3000
echo ========================================================
