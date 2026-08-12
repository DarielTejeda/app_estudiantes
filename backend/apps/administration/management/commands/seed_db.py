from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta

from apps.accounts.models import User, StudentProfile, TeacherProfile
from apps.courses.models import AcademicTerm, Department, Course, Section, Enrollment
from apps.modules.models import CourseModule, ModuleItem, StudentProgress
from apps.assignments.models import Assignment, Rubric, RubricCriterion, Submission, Grade
from apps.forums.models import ForumTopic, ForumPost, ForumReaction
from apps.calendar_app.models import CalendarEvent
from apps.notifications.models import Notification

class Command(BaseCommand):
    help = 'Puebla la base de datos con datos universitarios de prueba totalmente funcionales para desarrollo.'

    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING('Iniciando proceso de Seed de la Base de Datos Nexus LMS...'))

        # 1. Período Académico y Departamento
        term, _ = AcademicTerm.objects.get_or_create(
            name='2026-C1 (Cuatrimestre 1 - 2026)',
            defaults={
                'start_date': timezone.now().date() - timedelta(days=30),
                'end_date': timezone.now().date() + timedelta(days=90),
                'is_active': True
            }
        )

        dept, _ = Department.objects.get_or_create(
            code='ING',
            defaults={'name': 'Facultad de Ingeniería y Tecnología'}
        )

        # 2. Usuarios
        # Admin
        admin, created = User.objects.get_or_create(
            email='admin@unapec.edu.do',
            defaults={
                'username': 'admin',
                'first_name': 'Administrador',
                'last_name': 'Institucional',
                'role': User.Role.ADMIN,
                'is_staff': True,
                'is_superuser': True,
                'bio': 'Administrador general del sistema Nexus LMS.'
            }
        )
        if created:
            admin.set_password('Password123!')
            admin.save()

        # Teacher
        teacher, created = User.objects.get_or_create(
            email='profesor@unapec.edu.do',
            defaults={
                'username': 'cmendoza',
                'first_name': 'Carlos',
                'last_name': 'Mendoza',
                'role': User.Role.TEACHER,
                'bio': 'Profesor Titular de Ingeniería de Software con 12 años de experiencia docente.'
            }
        )
        if created:
            teacher.set_password('Password123!')
            teacher.save()
            TeacherProfile.objects.create(
                user=teacher,
                employee_code='EMP-202601',
                department_name='Facultad de Ingeniería',
                specialty='Arquitectura de Software'
            )

        # Student 1
        student1, created = User.objects.get_or_create(
            email='estudiante@unapec.edu.do',
            defaults={
                'username': 'jperez',
                'first_name': 'Juan',
                'last_name': 'Pérez',
                'role': User.Role.STUDENT,
                'bio': 'Estudiante de término de Ingeniería de Software apasionado por la web.'
            }
        )
        if created:
            student1.set_password('Password123!')
            student1.save()
            StudentProfile.objects.create(
                user=student1,
                student_code='2022-0145',
                career='Ingeniería de Software',
                enrollment_year=2022
            )

        # Student 2
        student2, created = User.objects.get_or_create(
            email='maria.gomez@unapec.edu.do',
            defaults={
                'username': 'mgomez',
                'first_name': 'María',
                'last_name': 'Gómez',
                'role': User.Role.STUDENT,
                'bio': 'Estudiante de Ingeniería en Sistemas apasionada por la Inteligencia Artificial.'
            }
        )
        if created:
            student2.set_password('Password123!')
            student2.save()
            StudentProfile.objects.create(
                user=student2,
                student_code='2023-0899',
                career='Ingeniería en Sistemas',
                enrollment_year=2023
            )

        # 3. Cursos y Secciones
        course, _ = Course.objects.get_or_create(
            code='INF-302',
            defaults={
                'name': 'Ingeniería de Software II',
                'description': 'Curso avanzado sobre diseño de arquitectura de software enterprise, patrones de diseño, desarrollo Full-Stack con Django y React, e integración continua.',
                'department': dept,
                'credits': 4
            }
        )

        section, _ = Section.objects.get_or_create(
            course=course,
            term=term,
            section_number='001',
            defaults={
                'teacher': teacher,
                'access_code': 'SEC-INF302-2026',
                'capacity': 35,
                'schedule_description': 'Lunes y Miércoles 18:00 - 20:00 (Aula LAB-3)'
            }
        )

        # Inscripciones
        Enrollment.objects.get_or_create(student=student1, section=section, defaults={'status': Enrollment.Status.ACTIVE})
        Enrollment.objects.get_or_create(student=student2, section=section, defaults={'status': Enrollment.Status.ACTIVE})

        # 4. Módulos y Contenido
        mod1, _ = CourseModule.objects.get_or_create(
            section=section,
            order=1,
            defaults={
                'title': 'Módulo 1: Fundamentos de Arquitectura Clean y Monorepo',
                'description': 'Introducción al diseño arquitectónico moderno para LMS empresarial.',
                'is_published': True
            }
        )

        ModuleItem.objects.get_or_create(
            module=mod1,
            order=1,
            defaults={
                'title': 'Lectura 1.1: Guía de Arquitectura de Sistemas LMS',
                'item_type': ModuleItem.ItemType.PAGE,
                'content_text': '<h1>Bienvenido al Módulo 1</h1><p>En este módulo analizaremos cómo estructurar una plataforma académica de nivel empresarial separando la capa de backend en servicios y el frontend en un Design System estricto.</p>',
                'is_published': True
            }
        )

        # Progreso de prueba
        item1 = ModuleItem.objects.filter(module=mod1).first()
        if item1:
            StudentProgress.objects.get_or_create(student=student1, module_item=item1, defaults={'is_completed': True})

        # 5. Asignaciones y Rúbricas
        assignment, _ = Assignment.objects.get_or_create(
            section=section,
            title='Proyecto 1: Diseño de Arquitectura y Modelo de Datos ERD',
            defaults={
                'module': mod1,
                'description': 'Presentar el diagrama de modelo de datos ERD detallado y el diseño de la API REST para el LMS.',
                'due_date': timezone.now() + timedelta(days=5),
                'max_score': 100.00,
                'submission_type': Assignment.SubmissionType.TEXT,
                'is_published': True
            }
        )

        rubric, _ = Rubric.objects.get_or_create(
            assignment=assignment,
            defaults={'title': 'Rúbrica de Proyecto 1', 'total_points': 100.00}
        )
        RubricCriterion.objects.get_or_create(rubric=rubric, order=1, defaults={'description': 'Modelo ERD y Normalización 3NF', 'max_points': 50.00})
        RubricCriterion.objects.get_or_create(rubric=rubric, order=2, defaults={'description': 'Especificación de API REST / OpenAPI', 'max_points': 50.00})

        # 6. Entrega y Calificación de prueba
        submission, _ = Submission.objects.get_or_create(
            assignment=assignment,
            student=student1,
            attempt_number=1,
            defaults={
                'submission_text': 'Se adjunta la documentación técnica con la especificación OpenAPI y el diagrama ERD en Mermaid.',
                'status': Submission.Status.GRADED
            }
        )

        Grade.objects.get_or_create(
            submission=submission,
            defaults={
                'grader': teacher,
                'score': 95.00,
                'feedback_text': 'Excelente diseño de base de datos. La normalización cumple todos los requisitos solicitados.'
            }
        )

        # 7. Foros de Discusión
        topic, _ = ForumTopic.objects.get_or_create(
            section=section,
            title='Foro de Consultas: Dudas sobre la entrega del Proyecto 1',
            defaults={
                'author': teacher,
                'content': 'Espacio dedicado para resolver cualquier inquietud sobre la entrega de arquitectura.',
                'is_pinned': True
            }
        )

        post, _ = ForumPost.objects.get_or_create(
            topic=topic,
            author=student1,
            parent_post=None,
            defaults={'content': 'Profesor, ¿podemos incluir diagramas en formato Mermaid dentro del repositorio?'}
        )

        ForumPost.objects.get_or_create(
            topic=topic,
            author=teacher,
            parent_post=post,
            defaults={'content': '¡Correcto Juan! El formato Mermaid es completamente aceptado.'}
        )

        # 8. Notificaciones de prueba
        Notification.objects.get_or_create(
            recipient=student1,
            title='Calificación publicada: Proyecto 1',
            defaults={
                'message': 'Has obtenido 95/100 en tu Proyecto 1: Diseño de Arquitectura.',
                'notification_type': Notification.NotificationType.GRADE_POSTED,
                'target_url': '/grades'
            }
        )

        self.stdout.write(self.style.SUCCESS('¡Base de datos cargada exitosamente con datos de prueba universitarios!'))
        self.stdout.write(self.style.SUCCESS('Credenciales para probar el sistema:'))
        self.stdout.write(self.style.SUCCESS('  - Administrador: admin@unapec.edu.do / Password123!'))
        self.stdout.write(self.style.SUCCESS('  - Profesor:      profesor@unapec.edu.do / Password123!'))
        self.stdout.write(self.style.SUCCESS('  - Estudiante:    estudiante@unapec.edu.do / Password123!'))
