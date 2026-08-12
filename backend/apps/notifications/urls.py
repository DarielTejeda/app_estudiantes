from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import NotificationViewSet, MarkReadView, MarkAllReadView

router = DefaultRouter()
router.register('', NotificationViewSet, basename='notification')

urlpatterns = [
    path('<int:notification_id>/read/', MarkReadView.as_view(), name='notification_mark_read'),
    path('read-all/', MarkAllReadView.as_view(), name='notification_mark_all_read'),
    path('', include(router.urls)),
]
