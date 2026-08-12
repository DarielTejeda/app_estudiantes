from django.db import models
from django.conf import settings
from apps.courses.models import Section

class CalendarEvent(models.Model):
    class EventType(models.TextChoices):
        ASSIGNMENT_DUE = 'ASSIGNMENT_DUE', 'Fecha de Entrega'
        EXAM = 'EXAM', 'Examen / Evaluación'
        LECTURE = 'LECTURE', 'Clase / Videoconferencia'
        HOLIDAY = 'HOLIDAY', 'Feriado / Asueto'
        PERSONAL = 'PERSONAL', 'Evento Personal'

    title = models.CharField('Título del Evento', max_length=200)
    description = models.TextField('Descripción', blank=True)
    event_type = models.CharField('Tipo de Evento', max_length=30, choices=EventType.choices, default=EventType.PERSONAL)
    start_time = models.DateTimeField('Fecha y Hora de Inicio')
    end_time = models.DateTimeField('Fecha y Hora de Fin', null=True, blank=True)
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='calendar_events', null=True, blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_events')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Evento de Calendario'
        verbose_name_plural = 'Eventos de Calendario'
        ordering = ['start_time']

    def __str__(self):
        return f"{self.title} ({self.get_event_type_display()}) - {self.start_time.strftime('%Y-%m-%d %H:%M')}"
