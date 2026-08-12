@echo off
echo ========================================================
echo   Iniciando Backend Django (Nexus Academic LMS)
echo ========================================================

cd %~dp0backend

if not exist venv (
    echo Creando entorno virtual Python...
    python -m venv venv
)

echo Activando entorno virtual e instalando dependencias...
call venv\Scripts\activate.bat
pip install -r requirements.txt

echo Aplicando migraciones de base de datos local...
python manage.py migrate

echo Poblando base de datos con datos universitarios (seed_db)...
python manage.py seed_db

echo ========================================================
echo   Servidor Backend corriendo en: http://127.0.0.1:8000
echo ========================================================
python manage.py runserver 8000
pause
