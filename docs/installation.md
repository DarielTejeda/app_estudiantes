# Guía de Instalación y Ejecución Local (Sin Docker) - Nexus Academic LMS

## Opción 1: Ejecución Automática con un Solo Clic (Windows)

Si estás en Windows y no tienes Docker instalado, se han creado scripts `.bat` automatizados en la raíz del proyecto que configuran los entornos virtuales, instalan las dependencias, aplican las migraciones de base de datos SQLite y pueblan la base de datos automáticamente.

1. **Configura tu conexión a PostgreSQL (Opcional)**:
   - Edita el archivo `.env` en la raíz con el usuario, clave y base de datos de tu PostgreSQL local.
   - Si no configuras PostgreSQL o la BD no existe, el sistema utilizará SQLite (`db.sqlite3`) automáticamente.

2. **Doble clic en `start_local.bat`** (o ejecútalo en la consola):
   ```cmd
   start_local.bat
   ```
3. Este comando abrirá dos ventanas:
   - **Backend Django**: `http://127.0.0.1:8000`
   - **Frontend React**: `http://localhost:3000`


---

## Opción 2: Ejecución Manual Paso a Paso (Sin Docker)

### 1. Backend (Django)
```bash
cd backend

# Crear entorno virtual de Python
python -m venv venv

# Activar el entorno virtual
# En Windows CMD:
venv\Scripts\activate.bat
# En Linux/macOS:
source venv/bin/activate

# Instalar dependencias de Python
pip install -r requirements.txt

# Aplicar migraciones
python manage.py migrate

# Cargar datos universitarios de prueba (Seed Data)
python manage.py seed_db

# Iniciar servidor de desarrollo en puerto 8000
python manage.py runserver 8000
```

### 2. Frontend (React + Vite)
```bash
cd frontend

# Instalar dependencias npm
npm install

# Iniciar servidor de desarrollo React
npm run dev
```

El servidor del frontend correrá en http://localhost:3000.

---

## 🔑 Credenciales Iniciales de Prueba (Seed Data)
- **Administrador**: `admin@unapec.edu.do` | `Password123!`
- **Profesor**: `profesor@unapec.edu.do` | `Password123!`
- **Estudiante**: `estudiante@unapec.edu.do` | `Password123!`
