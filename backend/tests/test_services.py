import pytest
from apps.accounts.models import User
from apps.accounts.services import AuthService
from apps.courses.models import AcademicTerm, Department, Course, Section, Enrollment
from apps.courses.services import CourseService
from apps.assignments.models import Assignment, Submission
from apps.assignments.services import AssignmentService
from apps.grades.services import GradebookService

@pytest.mark.django_db
class TestNexusServices:

    def test_user_registration_service(self):
        user_data = {
            'email': 'test.student@unapec.edu.do',
            'username': 'teststudent',
            'first_name': 'Prueba',
            'last_name': 'Estudiante',
            'password': 'Password123!',
            'role': User.Role.STUDENT,
            'career': 'Ingeniería de Software'
        }
        user = AuthService.register_user(user_data)
        assert user.id is not None
        assert user.email == 'test.student@unapec.edu.do'
        assert user.student_profile.career == 'Ingeniería de Software'

    def test_course_enrollment_service(self):
        # Crear usuario
        student = User.objects.create_user(
            email='st1@unapec.edu.do', username='st1', password='Password123!', role=User.Role.STUDENT
        )
        term = AcademicTerm.objects.create(name='2026-C1', start_date='2026-01-01', end_date='2026-04-30')
        dept = Department.objects.create(code='ING', name='Ingeniería')
        course = Course.objects.create(code='INF-101', name='Intro a Programación', department=dept)
        section = Section.objects.create(
            course=course, term=term, section_number='001', access_code='CODE123', capacity=30
        )

        enrollment = CourseService.enroll_student_by_code(student, 'CODE123')
        assert enrollment.id is not None
        assert enrollment.status == Enrollment.Status.ACTIVE

    def test_gradebook_calculation(self):
        student = User.objects.create_user(
            email='st2@unapec.edu.do', username='st2', password='Password123!', role=User.Role.STUDENT
        )
        teacher = User.objects.create_user(
            email='prof1@unapec.edu.do', username='prof1', password='Password123!', role=User.Role.TEACHER
        )
        term = AcademicTerm.objects.create(name='2026-C1', start_date='2026-01-01', end_date='2026-04-30')
        dept = Department.objects.create(code='ING', name='Ingeniería')
        course = Course.objects.create(code='INF-102', name='Estructuras de Datos', department=dept)
        section = Section.objects.create(
            course=course, term=term, section_number='001', access_code='CODE456', teacher=teacher
        )
        Enrollment.objects.create(student=student, section=section)

        from django.utils import timezone
        from datetime import timedelta
        assignment = Assignment.objects.create(
            section=section,
            title='Tarea 1',
            description='Test',
            due_date=timezone.now() + timedelta(days=2),
            max_score=100.00
        )

        submission = AssignmentService.create_submission(
            student=student, assignment_id=assignment.id, submission_text='Solución'
        )

        grade = AssignmentService.grade_submission(
            grader=teacher, submission_id=submission.id, score=90.00, feedback_text='Muy bien'
        )

        assert grade.score == 90.00
        summary = GradebookService.get_student_summary(student)
        assert len(summary) == 1
        assert summary[0]['percentage'] == 90.0
        assert summary[0]['letter_grade'] == 'A'
