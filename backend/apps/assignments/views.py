from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema

from .models import Assignment, Submission
from .serializers import (
    AssignmentSerializer,
    SubmissionSerializer,
    CreateSubmissionSerializer,
    GradeSubmissionSerializer
)
from .services import AssignmentService
from apps.common.permissions import IsTeacherUserRole, IsAdminUserRole

class AssignmentViewSet(viewsets.ModelViewSet):
    serializer_class = AssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        section_id = self.request.query_params.get('section_id')
        queryset = Assignment.objects.select_related('section', 'rubric').prefetch_related('rubric__criteria').all()
        if section_id:
            queryset = queryset.filter(section_id=section_id)
        if self.request.user.role == 'STUDENT':
            queryset = queryset.filter(is_published=True)
        return queryset

    @action(detail=True, methods=['get'])
    def submissions(self, request, pk=None):
        assignment = self.get_object()
        if request.user.role == 'STUDENT':
            submissions = assignment.submissions.filter(student=request.user)
        else:
            submissions = assignment.submissions.all()
        serializer = SubmissionSerializer(submissions, many=True)
        return Response({'success': True, 'results': serializer.data})


class SubmitAssignmentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, assignment_id):
        serializer = CreateSubmissionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        files = request.FILES.getlist('files')

        submission = AssignmentService.create_submission(
            student=request.user,
            assignment_id=assignment_id,
            submission_text=serializer.validated_data.get('submission_text', ''),
            submission_url=serializer.validated_data.get('submission_url', ''),
            files=files
        )

        return Response({
            'success': True,
            'message': 'Tarea entregada exitosamente.',
            'data': SubmissionSerializer(submission).data
        }, status=status.HTTP_201_CREATED)


class GradeSubmissionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, submission_id):
        if request.user.role not in ['TEACHER', 'ADMIN'] and not request.user.is_superuser:
            return Response({'success': False, 'message': 'No tienes permisos para calificar entregas.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = GradeSubmissionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        grade = AssignmentService.grade_submission(
            grader=request.user,
            submission_id=submission_id,
            score=serializer.validated_data['score'],
            feedback_text=serializer.validated_data.get('feedback_text', '')
        )

        return Response({
            'success': True,
            'message': 'Calificación y retroalimentación guardadas correctamente.',
            'data': SubmissionSerializer(grade.submission).data
        })
