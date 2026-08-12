@echo off
echo ========================================================
echo   Iniciando Frontend React Vite (Nexus Academic LMS)
echo ========================================================

cd %~dp0frontend

if not exist node_modules (
    echo Instalando paquetes npm del frontend...
    call npm install
)

echo ========================================================
echo   Aplicacion React corriendo en: http://localhost:3000
echo ========================================================
call npm run dev
pause
