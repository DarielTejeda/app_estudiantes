from django.db import models
from django.conf import settings

class Notification(models.Model):
    class NotificationType(models.TextChoices):
        GRADE_POSTED = 'GRADE_POSTED', 'Calificación Publicada'
        ANNOUNCEMENT = 'ANNOUNCEMENT', 'Nuevo Anuncio'
        DUE_DATE_REMINDER = 'DUE_DATE_REMINDER', 'Recordatorio de Entrega'
        FORUM_REPLY = 'FORUM_REPLY', 'Respuesta en Foro'
        DIRECT_MESSAGE = 'DIRECT_MESSAGE', 'Mensaje Directo'

    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField('Título de la Notificación', max_length=200)
    message = models.TextField('Mensaje / Detalle')
    notification_type = models.CharField('Tipo', max_length=30, choices=NotificationType.choices, default=NotificationType.ANNOUNCEMENT)
    target_url = models.CharField('Enlace Interno', max_length=300, blank=True)
    is_read = models.BooleanField('Leído', default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Notificación'
        verbose_name_plural = 'Notificaciones'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} -> {self.recipient.get_full_name()} ({'Leído' if self.is_read else 'No leído'})"
