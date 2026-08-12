# Nexus Academic LMS — Plataforma Estudiantil Universitaria

[![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-5.0-success.svg)](https://www.djangoproject.com/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-accent.svg)](https://tailwindcss.com/)

**Nexus Academic LMS** es una plataforma de gestión académica universitaria completa de nivel empresarial inspirada en Canvas LMS (utilizada por la UNAPEC), construida con una identidad visual sobria, moderna y de alta densidad de información.

Todo dato registrado, editado o consultado dentro de la plataforma persiste en una base de datos real y es **100% funcional de punta a punta**, sin datos falsos ni simulaciones.

---

## 💻 Ejecución Local Rápida (Sin Docker)

Si no tienes Docker instalado, puedes iniciar toda la aplicación localmente en Windows ejecutando un solo script:

```cmd
start_local.bat
```

O ejecutando manualmente:

### Backend (Django)
```cmd
cd backend
python -m venv venv
venv\Scripts\activate.bat
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_db
python manage.py runserver 8000
```

### Frontend (React + Vite)
```cmd
cd frontend
npm install
npm run dev
```

---

## 🗄️ Base de Datos (PostgreSQL Local o SQLite Fallback)

El sistema se conecta a tu **PostgreSQL local** utilizando la configuración del archivo `.env`:
- Ajusta tus credenciales en `.env` (`POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST=localhost`, `POSTGRES_PORT=5432`).
- Si PostgreSQL no estuviera iniciado o la base de datos no existiera en primer inicio, el sistema conmuta automáticamente a `db.sqlite3` para garantizar el inicio local.

---


## 🌐 URLs del Sistema
- **Frontend App**: http://localhost:3000
- **Backend API**: http://127.0.0.1:8000/api/v1/
- **Documentación Swagger / OpenAPI**: http://127.0.0.1:8000/api/docs/
- **Panel Admin Django**: http://127.0.0.1:8000/admin/

---

## 🔑 Credenciales de Acceso Rápidas (Seed Data)

| Rol | Correo Electrónico | Contraseña |
|---|---|---|
| **Administrador** | `admin@unapec.edu.do` | `Password123!` |
| **Profesor Titular** | `profesor@unapec.edu.do` | `Password123!` |
| **Estudiante** | `estudiante@unapec.edu.do` | `Password123!` |

---

## 📚 Documentación Técnica (/docs)
- [Arquitectura del Sistema](docs/architecture.md)
- [Design System de Nexus LMS](docs/design-system.md)
- [Guía de Instalación y Despliegue Local](docs/installation.md)
- [Colección de Endpoints API (.http)](docs/api_collection.http)
- [Roadmap del Producto](ROADMAP.md)

---

*Desarrollado para Nexus Academic LMS - 2026*
