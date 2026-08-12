from django.db import models
from django.conf import settings
from apps.courses.models import Section
from apps.modules.models import CourseModule

class Assignment(models.Model):
    class SubmissionType(models.TextChoices):
        FILE = 'FILE', 'Subida de Archivo'
        TEXT = 'TEXT', 'Entrada de Texto Libre'
        URL = 'URL', 'Enlace URL'

    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='assignments')
    module = models.ForeignKey(CourseModule, on_delete=models.SET_NULL, null=True, blank=True, related_name='assignments')
    title = models.CharField('Título de la Asignación', max_length=200)
    description = models.TextField('Instrucciones / Consigna')
    due_date = models.DateTimeField('Fecha y Hora Límite de Entrega')
    max_score = models.DecimalField('Puntuación Máxima', max_digits=5, decimal_places=2, default=100.00)
    submission_type = models.CharField('Tipo de Entrega', max_length=20, choices=SubmissionType.choices, default=SubmissionType.FILE)
    allowed_extensions = models.CharField('Extensiones Permitidas', max_length=100, default='.pdf,.zip,.docx')
    max_attempts = models.PositiveIntegerField('Número Máximo de Intentos', default=3)
    is_published = models.BooleanField('Publicado', default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Asignación / Tarea'
        verbose_name_plural = 'Asignaciones / Tareas'
        ordering = ['due_date', '-created_at']

    def __str__(self):
        return f"{self.title} ({self.section})"


class Rubric(models.Model):
    assignment = models.OneToOneField(Assignment, on_delete=models.CASCADE, related_name='rubric')
    title = models.CharField('Título de la Rúbrica', max_length=200, default='Rúbrica de Evaluación')
    total_points = models.DecimalField('Puntos Totales', max_digits=5, decimal_places=2, default=100.00)

    class Meta:
        verbose_name = 'Rúbrica'
        verbose_name_plural = 'Rúbricas'

    def __str__(self):
        return f"Rúbrica para: {self.assignment.title}"


class RubricCriterion(models.Model):
    rubric = models.ForeignKey(Rubric, on_delete=models.CASCADE, related_name='criteria')
    description = models.CharField('Criterio de Evaluación', max_length=300)
    max_points = models.DecimalField('Puntos Máximos del Criterio', max_digits=5, decimal_places=2)
    order = models.PositiveIntegerField('Orden', default=1)

    class Meta:
        verbose_name = 'Criterio de Rúbrica'
        verbose_name_plural = 'Criterios de Rúbricas'
        ordering = ['order']

    def __str__(self):
        return f"{self.description} ({self.max_points} pts)"


class Submission(models.Model):
    class Status(models.TextChoices):
        SUBMITTED = 'SUBMITTED', 'Entregado'
        GRADED = 'GRADED', 'Calificado'
        LATE = 'LATE', 'Entrega Tardía'
        RESUBMITTED = 'RESUBMITTED', 'Reentregado'

    assignment = models.ForeignKey(Assignment, on_delete=models.CASCADE, related_name='submissions')
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='submissions')
    submitted_at = models.DateTimeField('Fecha de Entrega', auto_now_add=True)
    attempt_number = models.PositiveIntegerField('Intento Número', default=1)
    submission_text = models.TextField('Texto de la Entrega', blank=True)
    submission_url = models.URLField('Enlace Entregado', max_length=500, blank=True)
    status = models.CharField('Estado de Entrega', max_length=20, choices=Status.choices, default=Status.SUBMITTED)

    class Meta:
        verbose_name = 'Entrega de Tarea'
        verbose_name_plural = 'Entregas de Tareas'
        ordering = ['-submitted_at']
        unique_together = ('assignment', 'student', 'attempt_number')

    def __str__(self):
        return f"Entrega {self.student.get_full_name()} -> {self.assignment.title} (Intento {self.attempt_number})"


class SubmissionFile(models.Model):
    submission = models.ForeignKey(Submission, on_delete=models.CASCADE, related_name='files')
    file = models.FileField('Archivo Adjunto', upload_to='submissions/')
    filename = models.CharField('Nombre del Archivo', max_length=255)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Archivo de Entrega'
        verbose_name_plural = 'Archivos de Entregas'

    def __str__(self):
        return f"{self.filename} ({self.submission})"


class Grade(models.Model):
    submission = models.OneToOneField(Submission, on_delete=models.CASCADE, related_name='grade')
    grader = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='given_grades')
    score = models.DecimalField('Calificación Obtenida', max_digits=5, decimal_places=2)
    feedback_text = models.TextField('Retroalimentación del Profesor', blank=True)
    graded_at = models.DateTimeField('Fecha de Calificación', auto_now_add=True)

    class Meta:
        verbose_name = 'Calificación'
        verbose_name_plural = 'Calificaciones'

    def __str__(self):
        return f"Nota: {self.score} / {self.submission.assignment.max_score} ({self.submission.student.get_full_name()})"
