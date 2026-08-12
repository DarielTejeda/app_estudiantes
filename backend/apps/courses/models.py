from django.db import models
from django.conf import settings

class AcademicTerm(models.Model):
    name = models.CharField('Nombre del Período', max_length=100) # Ej: 2026-C1
    start_date = models.DateField('Fecha de Inicio')
    end_date = models.DateField('Fecha de Finalización')
    is_active = models.BooleanField('Período Activo', default=True)

    class Meta:
        verbose_name = 'Período Académico'
        verbose_name_plural = 'Períodos Académicos'
        ordering = ['-start_date']

    def __str__(self):
        return f"{self.name} ({'Activo' if self.is_active else 'Inactivo'})"


class Department(models.Model):
    code = models.CharField('Código', max_length=10, unique=True)
    name = models.CharField('Nombre del Departamento', max_length=150)

    class Meta:
        verbose_name = 'Departamento'
        verbose_name_plural = 'Departamentos'

    def __str__(self):
        return f"{self.code} - {self.name}"


class Course(models.Model):
    code = models.CharField('Clave / Código de Asignatura', max_length=20, unique=True)
    name = models.CharField('Nombre de la Asignatura', max_length=200)
    description = models.TextField('Descripción / Programa', blank=True)
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='courses')
    credits = models.PositiveIntegerField('Créditos Académicos', default=3)
    syllabus_file = models.FileField('Sílabo en PDF', upload_to='syllabi/', null=True, blank=True)
    cover_image = models.ImageField('Imagen de Portada', upload_to='course_covers/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Asignatura / Curso'
        verbose_name_plural = 'Asignaturas / Cursos'
        ordering = ['code']

    def __str__(self):
        return f"{self.code} - {self.name}"


class Section(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='sections')
    term = models.ForeignKey(AcademicTerm, on_delete=models.CASCADE, related_name='sections')
    section_number = models.CharField('Número de Sección', max_length=20) # Ej: 001, SEC-A
    teacher = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='teaching_sections')
    access_code = models.CharField('Código de Autoinscripción', max_length=50, unique=True)
    capacity = models.PositiveIntegerField('Cupo Máximo', default=35)
    schedule_description = models.CharField('Horario y Aula', max_length=200, blank=True) # Ej: Lun/Mie 18:00 - 20:00 (Aula LAB-3)

    class Meta:
        verbose_name = 'Sección de Curso'
        verbose_name_plural = 'Secciones de Cursos'
        unique_together = ('course', 'term', 'section_number')

    def __str__(self):
        return f"{self.course.code}-{self.section_number} ({self.term.name})"


class Enrollment(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Activo'
        DROPPED = 'DROPPED', 'Retirado'
        COMPLETED = 'COMPLETED', 'Completado'

    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='enrollments')
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='enrollments')
    enrolled_at = models.DateTimeField('Fecha de Inscripción', auto_now_add=True)
    status = models.CharField('Estado', max_length=20, choices=Status.choices, default=Status.ACTIVE)
    final_score = models.DecimalField('Calificación Final', max_digits=5, decimal_places=2, null=True, blank=True)

    class Meta:
        verbose_name = 'Inscripción'
        verbose_name_plural = 'Inscripciones'
        unique_together = ('student', 'section')

    def __str__(self):
        return f"{self.student.get_full_name()} -> {self.section}"
