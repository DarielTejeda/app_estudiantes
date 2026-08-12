from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CalendarEventViewSet, ExportICSView

router = DefaultRouter()
router.register('', CalendarEventViewSet, basename='calendar-event')

urlpatterns = [
    path('export/ics/', ExportICSView.as_view(), name='calendar_export_ics'),
    path('', include(router.urls)),
]
