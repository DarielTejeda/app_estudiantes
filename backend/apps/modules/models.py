from django.db import models
from django.conf import settings
from apps.courses.models import Section

class CourseModule(models.Model):
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='modules')
    title = models.CharField('Título del Módulo', max_length=200)
    description = models.TextField('Descripción del Módulo', blank=True)
    order = models.PositiveIntegerField('Orden de Secuencia', default=1)
    is_published = models.BooleanField('Publicado', default=True)
    unlock_date = models.DateTimeField('Fecha de Desbloqueo', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Módulo del Curso'
        verbose_name_plural = 'Módulos de Cursos'
        ordering = ['order', 'created_at']

    def __str__(self):
        return f"Módulo {self.order}: {self.title} ({self.section})"


class ModuleItem(models.Model):
    class ItemType(models.TextChoices):
        PAGE = 'PAGE', 'Página de Lectura'
        FILE = 'FILE', 'Archivo / Documento'
        EXTERNAL_LINK = 'EXTERNAL_LINK', 'Enlace Externo / Video'
        ASSIGNMENT_REF = 'ASSIGNMENT_REF', 'Tarea / Asignación'

    module = models.ForeignKey(CourseModule, on_delete=models.CASCADE, related_name='items')
    title = models.CharField('Título del Recurso', max_length=200)
    item_type = models.CharField('Tipo de Contenido', max_length=20, choices=ItemType.choices, default=ItemType.PAGE)
    content_text = models.TextField('Contenido HTML / Markdown', blank=True)
    file_attachment = models.FileField('Archivo Adjunto', upload_to='module_files/', null=True, blank=True)
    external_url = models.URLField('Enlace Externo', max_length=500, blank=True)
    order = models.PositiveIntegerField('Orden', default=1)
    is_published = models.BooleanField('Publicado', default=True)

    class Meta:
        verbose_name = 'Ítem de Módulo'
        verbose_name_plural = 'Ítems de Módulos'
        ordering = ['order', 'id']

    def __str__(self):
        return f"{self.get_item_type_display()} - {self.title}"


class StudentProgress(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='module_progress')
    module_item = models.ForeignKey(ModuleItem, on_delete=models.CASCADE, related_name='student_progresses')
    is_completed = models.BooleanField('Completado', default=True)
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Progreso de Estudiante'
        verbose_name_plural = 'Progresos de Estudiantes'
        unique_together = ('student', 'module_item')

    def __str__(self):
        return f"{self.student.get_full_name()} -> {self.module_item.title}"
