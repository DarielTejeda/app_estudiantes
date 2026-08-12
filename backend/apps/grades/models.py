from django.db import models
from django.conf import settings
from apps.courses.models import Section

class CourseGradeWeight(models.Model):
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='grade_weights')
    category_name = models.CharField('Categoría de Evaluación', max_length=100) # Ej: Tareas, Exámenes, Proyecto Final
    weight_percentage = models.DecimalField('Porcentaje Ponderado (%)', max_digits=5, decimal_places=2)

    class Meta:
        verbose_name = 'Ponderación de Categoría'
        verbose_name_plural = 'Ponderaciones de Categorías'
        unique_together = ('section', 'category_name')

    def __str__(self):
        return f"{self.category_name} ({self.weight_percentage}%) - {self.section}"


class StudentFinalGrade(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='final_grades')
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='student_final_grades')
    calculated_grade = models.DecimalField('Promedio Calculado', max_digits=5, decimal_places=2, default=0.00)
    letter_grade = models.CharField('Nota Literal', max_length=5, default='N/A') # A, B, C, F
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Nota Final de Estudiante'
        verbose_name_plural = 'Notas Finales de Estudiantes'
        unique_together = ('student', 'section')

    def __str__(self):
        return f"{self.student.get_full_name()} -> {self.section}: {self.calculated_grade} ({self.letter_grade})"
