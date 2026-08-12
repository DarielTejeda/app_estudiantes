from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import AuditLog
from .serializers import AuditLogSerializer
from apps.accounts.models import User
from apps.courses.models import Course, Section, Enrollment
from apps.assignments.models import Submission, Grade
from apps.common.permissions import IsAdminUserRole

class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdminUserRole]
    queryset = AuditLog.objects.select_related('user').all()


class SystemStatsView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        total_students = User.objects.filter(role=User.Role.STUDENT).count()
        total_teachers = User.objects.filter(role=User.Role.TEACHER).count()
        total_courses = Course.objects.count()
        total_sections = Section.objects.count()
        total_enrollments = Enrollment.objects.filter(status=Enrollment.Status.ACTIVE).count()
        total_submissions = Submission.objects.count()

        graded_count = Grade.objects.count()
        passing_grades = Grade.objects.filter(score__gte=70.0).count()
        pass_rate = round((passing_grades / graded_count * 100), 1) if graded_count > 0 else 100.0

        return Response({
            'success': True,
            'data': {
                'total_students': total_students,
                'total_teachers': total_teachers,
                'total_courses': total_courses,
                'total_sections': total_sections,
                'total_enrollments': total_enrollments,
                'total_submissions': total_submissions,
                'pass_rate_percentage': pass_rate
            }
        })
