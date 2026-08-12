# Arquitectura del Sistema - Nexus Academic LMS

## Visión General
Nexus Academic LMS es una plataforma de gestión académica universitaria inspirada en Canvas LMS, diseñada bajo principios de arquitectura limpia, modular y desacoplada.

```
                  +-----------------------------------+
                  |         Cliente React (SPA)       |
                  |     TypeScript + Tailwind CSS     |
                  +-----------------+-----------------+
                                    |
                    REST API (HTTPS)| / WebSockets (WSS)
                                    v
                  +-----------------+-----------------+
                  |      Django 5 ASGI (Daphne)       |
                  |     Django REST Framework (DRF)   |
                  +--------+----------------+---------+
                           |                |
             ORM (psycopg) |                | Channels / Celery Broker
                           v                v
                  +--------+-------+  +-----+------+
                  |   PostgreSQL   |  |   Redis    |
                  +----------------+  +-----+------+
                                            |
                                            v
                                     +------+------+
                                     |Celery Worker|
                                     +-------------+
```

---

## 1. Backend (Python / Django)
- **Framework**: Django 5.x con Django REST Framework (DRF).
- **Servidor ASGI**: Daphne para soporte nativo de HTTP y WebSockets en el mismo puerto.
- **Base de Datos**: PostgreSQL 16 con migraciones automáticas del ORM de Django.
- **Autenticación**: JSON Web Tokens (JWT) vía `djangorestframework-simplejwt`.
- **Capa de Servicios**: Todas las reglas de negocio complejas (cálculo de promedios, procesamiento de entregas, notificaciones) residen en módulos `services.py` dentro de cada app.
- **Procesamiento Asíncrono**: Celery + Redis para envío de correos, recordatorios y tareas programadas de Celery Beat.
- **WebSockets**: Django Channels + Redis Channel Layer para notificaciones en vivo.
- **Documentación API**: `drf-spectacular` genera OpenAPI 3.0 dinámico en `/api/docs/`.

---

## 2. Frontend (React / TypeScript)
- **Framework**: React 18 con TypeScript y Vite.
- **Estilos**: Tailwind CSS con un Design System personalizado de alta densidad.
- **Estado Servidor**: TanStack Query (React Query v5) para cacheo inteligente y sincronización con el backend.
- **Estado Cliente**: Zustand para autenticación y UI global.
- **Formularios**: React Hook Form + Zod para esquemas de validación estrictos.

---

## 3. Seguridad y Autorización
- **Control de Acceso Basado en Roles (RBAC)**: `STUDENT`, `TEACHER`, `ADMIN`.
- **Políticas de Autorización**: Clases de permisos personalizadas en DRF (`IsCourseTeacher`, `IsEnrolledStudent`, `IsSubmissionOwner`) para control fino de acceso a recursos.
