@echo off
echo ========================================================
echo   Iniciando Nexus Academic LMS - Modo Local Sin Docker
echo ========================================================

start "Nexus LMS Backend (Django)" "%~dp0run_local_backend.bat"
timeout /t 3 >nul
start "Nexus LMS Frontend (React)" "%~dp0run_local_frontend.bat"

echo.
echo ¡Servidores iniciados!
echo - Backend API: http://127.0.0.1:8000/api/v1/
echo - Frontend Web: http://localhost:3000
echo.
