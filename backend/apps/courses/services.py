from django.db import transaction
from rest_framework.exceptions import ValidationError, NotFound
from .models import Section, Enrollment, Course

class CourseService:
    @staticmethod
    @transaction.atomic
    def enroll_student_by_code(student, access_code):
        try:
            section = Section.objects.select_related('course', 'term').get(access_code=access_code)
        except Section.DoesNotExist:
            raise NotFound('No se encontró ninguna sección con el código de inscripción ingresado.')

        # Verificar si ya está inscrito
        if Enrollment.objects.filter(student=student, section=section).exists():
            raise ValidationError('Ya estás inscrito en esta sección.')

        # Verificar cupo
        current_enrolled = section.enrollments.filter(status=Enrollment.Status.ACTIVE).count()
        if current_enrolled >= section.capacity:
            raise ValidationError('Esta sección ha alcanzado el cupo máximo de estudiantes.')

        enrollment = Enrollment.objects.create(
            student=student,
            section=section,
            status=Enrollment.Status.ACTIVE
        )
        return enrollment

    @staticmethod
    def get_sections_for_user(user):
        if user.role == 'ADMIN' or user.is_superuser:
            return Section.objects.all().select_related('course', 'term', 'teacher')
        elif user.role == 'TEACHER':
            return Section.objects.filter(teacher=user).select_related('course', 'term')
        else: # STUDENT
            enrolled_section_ids = Enrollment.objects.filter(
                student=user, status=Enrollment.Status.ACTIVE
            ).values_list('section_id', flat=True)
            return Section.objects.filter(id__in=enrolled_section_ids).select_related('course', 'term', 'teacher')
