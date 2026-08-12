from rest_framework import serializers
from .models import CourseModule, ModuleItem, StudentProgress

class ModuleItemSerializer(serializers.ModelSerializer):
    is_completed = serializers.SerializerMethodField()

    class Meta:
        model = ModuleItem
        fields = [
            'id', 'module', 'title', 'item_type', 'content_text',
            'file_attachment', 'external_url', 'order', 'is_published', 'is_completed'
        ]

    def get_is_completed(self, obj):
        request = self.context.get('request')
        if request and request.user and request.user.is_authenticated:
            return StudentProgress.objects.filter(student=request.user, module_item=obj, is_completed=True).exists()
        return False


class CourseModuleSerializer(serializers.ModelSerializer):
    items = ModuleItemSerializer(many=True, read_only=True)

    class Meta:
        model = CourseModule
        fields = ['id', 'section', 'title', 'description', 'order', 'is_published', 'unlock_date', 'items']


class StudentProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProgress
        fields = ['id', 'student', 'module_item', 'is_completed', 'completed_at']
