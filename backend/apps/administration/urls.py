from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AuditLogViewSet, SystemStatsView

router = DefaultRouter()
router.register('audit-logs', AuditLogViewSet, basename='audit-log')

urlpatterns = [
    path('stats/', SystemStatsView.as_view(), name='system_stats'),
    path('', include(router.urls)),
]
