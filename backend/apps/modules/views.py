from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import CourseModule, ModuleItem
from .serializers import CourseModuleSerializer, ModuleItemSerializer, StudentProgressSerializer
from .services import ModuleService
from apps.common.permissions import IsTeacherUserRole, IsAdminUserRole

class CourseModuleViewSet(viewsets.ModelViewSet):
    serializer_class = CourseModuleSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        section_id = self.request.query_params.get('section_id')
        queryset = CourseModule.objects.prefetch_related('items').all()
        if section_id:
            queryset = queryset.filter(section_id=section_id)
        if self.request.user.role == 'STUDENT':
            queryset = queryset.filter(is_published=True)
        return queryset


class ModuleItemViewSet(viewsets.ModelViewSet):
    serializer_class = ModuleItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        module_id = self.request.query_params.get('module_id')
        queryset = ModuleItem.objects.all()
        if module_id:
            queryset = queryset.filter(module_id=module_id)
        if self.request.user.role == 'STUDENT':
            queryset = queryset.filter(is_published=True)
        return queryset


class CompleteItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, item_id):
        progress = ModuleService.mark_item_completed(request.user, item_id)
        return Response({
            'success': True,
            'message': 'Ítem marcado como completado.',
            'data': StudentProgressSerializer(progress).data
        })


class SectionProgressView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, section_id):
        progress = ModuleService.get_progress_summary(request.user, section_id)
        return Response({'success': True, 'data': progress})
