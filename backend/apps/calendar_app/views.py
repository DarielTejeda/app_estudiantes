from rest_framework import viewsets, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from django.http import HttpResponse
from ics import Calendar, Event

from .models import CalendarEvent
from .serializers import CalendarEventSerializer
from apps.courses.services import CourseService
from apps.assignments.models import Assignment

class CalendarEventViewSet(viewsets.ModelViewSet):
    serializer_class = CalendarEventSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        sections = CourseService.get_sections_for_user(user)
        section_ids = [s.id for s in sections]

        return CalendarEvent.objects.filter(
            section_id__in=section_ids
        ) | CalendarEvent.objects.filter(created_by=user)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ExportICSView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        sections = CourseService.get_sections_for_user(user)
        section_ids = [s.id for s in sections]

        c = Calendar()
        events = CalendarEvent.objects.filter(section_id__in=section_ids) | CalendarEvent.objects.filter(created_by=user)

        for ev in events:
            e = Event()
            e.name = ev.title
            e.description = ev.description
            e.begin = ev.start_time
            if ev.end_time:
                e.end = ev.end_time
            c.events.add(e)

        # Agregar también las entregas de tareas
        assignments = Assignment.objects.filter(section_id__in=section_ids, is_published=True)
        for a in assignments:
            e = Event()
            e.name = f"Entrega: {a.title}"
            e.description = a.description
            e.begin = a.due_date
            c.events.add(e)

        response = HttpResponse(c.serialize(), content_type='text/calendar')
        response['Content-Disposition'] = 'attachment; filename="nexus_calendar.ics"'
        return response
