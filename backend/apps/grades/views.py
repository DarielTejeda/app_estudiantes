from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from .services import GradebookService

class MyGradesView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        summary = GradebookService.get_student_summary(request.user)
        return Response({'success': True, 'data': summary})


class SectionGradebookView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, section_id):
        if request.user.role not in ['TEACHER', 'ADMIN'] and not request.user.is_superuser:
            return Response({'success': False, 'message': 'No tienes permisos para ver el gradebook de la sección.'}, status=status.HTTP_403_FORBIDDEN)

        gradebook_data = GradebookService.get_section_gradebook_matrix(section_id)
        return Response({'success': True, 'data': gradebook_data})
