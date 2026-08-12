from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema

from .models import AcademicTerm, Department, Course, Section, Enrollment
from .serializers import (
    AcademicTermSerializer,
    DepartmentSerializer,
    CourseSerializer,
    SectionSerializer,
    EnrollmentSerializer,
    EnrollByCodeSerializer
)
from .services import CourseService
from apps.common.permissions import IsAdminUserRole

class AcademicTermViewSet(viewsets.ModelViewSet):
    queryset = AcademicTerm.objects.all()
    serializer_class = AcademicTermSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUserRole()]
        return [permissions.IsAuthenticated()]


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUserRole()]
        return [permissions.IsAuthenticated()]


class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all().select_related('department')
    serializer_class = CourseSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUserRole()]
        return [permissions.IsAuthenticated()]


class SectionViewSet(viewsets.ModelViewSet):
    serializer_class = SectionSerializer

    def get_queryset(self):
        return CourseService.get_sections_for_user(self.request.user)

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUserRole()]
        return [permissions.IsAuthenticated()]

    @action(detail=True, methods=['get'])
    def students(self, request, pk=None):
        section = self.get_object()
        enrollments = section.enrollments.filter(status=Enrollment.Status.ACTIVE).select_related('student')
        serializer = EnrollmentSerializer(enrollments, many=True)
        return Response({'success': True, 'results': serializer.data})


class EnrollByCodeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(request=EnrollByCodeSerializer, responses=EnrollmentSerializer)
    def post(self, request):
        serializer = EnrollByCodeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        enrollment = CourseService.enroll_student_by_code(
            student=request.user,
            access_code=serializer.validated_data['access_code']
        )
        return Response({
            'success': True,
            'message': 'Te has inscrito exitosamente a la sección.',
            'data': EnrollmentSerializer(enrollment).data
        }, status=status.HTTP_201_CREATED)
