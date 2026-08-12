# ROADMAP.md - Nexus Academic LMS

Este documento rastrea la evolución del producto, las características del sistema y los módulos planificados para futuras iteraciones empresariales.

---

## 🚀 Iteración 1: Core MVP 100% Funcional (Actual)
- [x] Autenticación JWT con roles (Estudiante, Profesor, Administrador).
- [x] Perfil de usuario editable.
- [x] Gestión de Términos Académicos, Departamentos, Cursos y Secciones.
- [x] Auto-inscripción de estudiantes vía código de acceso y sílabo descargable.
- [x] Módulos secuenciales del curso con rastreo de progreso por estudiante.
- [x] Asignaciones con fechas de entrega, subida de archivos reales y rúbricas.
- [x] Entrega de tareas, historial y calificación por rúbrica.
- [x] Libro de calificaciones (Gradebook) con cálculo de promedios ponderados.
- [x] Calendario unificado de actividades con exportación .ics.
- [x] Notificaciones push en tiempo real vía WebSockets (Django Channels).
- [x] Foros de discusión por curso con respuestas anidadas y reacciones.
- [x] Mensajería interna (Chat privado Estudiante-Profesor).
- [x] Dashboard de administración y reportes institucionales.

---

## 🔮 Futuras Iteraciones (Roadmap Extendido)

### Iteración 2: Evaluaciones Automatizadas (Quizzes)
- [ ] Motor de Quizzes en vivo con preguntas de opción múltiple, verdadero/falso y respuesta corta.
- [ ] Tiempo límite estricto por intento y barajado de preguntas aleatorio.
- [ ] Integración de calificaciones de quizzes directamente al Gradebook.

### Iteración 3: Sistema de Videoconferencias y Aulas Virtuales
- [ ] Integración con BigBlueButton / Jitsi Meet para clases sincrónicas.
- [ ] Grabaciones de clases asociadas automáticamente a los módulos del curso.

### Iteración 4: Autenticación Avanzada e Integraciones Institucionales
- [ ] Soporte para Single Sign-On (SSO) con SAML2 y Google Workspace for Education.
- [ ] Autenticación de Dos Factores (2FA) nativa con TOTP (Google Authenticator/Authy).
- [ ] Almacenamiento en nube de archivos de entregas en AWS S3 / Azure Blob Storage.

---

*Última actualización: Agosto 2026*
