from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from .models import Notification

class NotificationService:
    @staticmethod
    def create_and_send_notification(recipient, title, message, notification_type, target_url=''):
        notification = Notification.objects.create(
            recipient=recipient,
            title=title,
            message=message,
            notification_type=notification_type,
            target_url=target_url
        )

        # Enviar notificación vía WebSocket en tiempo real
        try:
            channel_layer = get_channel_layer()
            group_name = f"user_notifications_{recipient.id}"
            async_to_sync(channel_layer.group_send)(
                group_name,
                {
                    "type": "send_notification",
                    "notification": {
                        "id": notification.id,
                        "title": notification.title,
                        "message": notification.message,
                        "notification_type": notification.notification_type,
                        "target_url": notification.target_url,
                        "created_at": notification.created_at.isoformat(),
                        "is_read": False
                    }
                }
            )
        except Exception:
            pass

        return notification

    @staticmethod
    def notify_grade_posted(submission):
        title = f"Calificación publicada: {submission.assignment.title}"
        message = f"Tu entrega en {submission.assignment.section.course.name} ha sido calificada con {submission.grade.score}/{submission.assignment.max_score} pts."
        target_url = f"/grades"
        return NotificationService.create_and_send_notification(
            recipient=submission.student,
            title=title,
            message=message,
            notification_type=Notification.NotificationType.GRADE_POSTED,
            target_url=target_url
        )
