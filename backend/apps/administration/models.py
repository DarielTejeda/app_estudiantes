from django.db import models
from django.conf import settings

class AuditLog(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='audit_logs')
    action = models.CharField('Acción Realizada', max_length=150)
    ip_address = models.GenericIPAddressField('Dirección IP', null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    details = models.JSONField('Detalles adicionales', default=dict, blank=True)

    class Meta:
        verbose_name = 'Registro de Auditoría'
        verbose_name_plural = 'Registros de Auditoría'
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.timestamp.strftime('%Y-%m-%d %H:%M')}] {self.user} - {self.action}"
