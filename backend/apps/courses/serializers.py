from rest_framework import serializers
from .models import AcademicTerm, Department, Course, Section, Enrollment
from apps.accounts.serializers import UserSerializer

class AcademicTermSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicTerm
        fields = ['id', 'name', 'start_date', 'end_date', 'is_active']


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ['id', 'code', 'name']


class CourseSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)

    class Meta:
        model = Course
        fields = [
            'id', 'code', 'name', 'description', 'department',
            'department_name', 'credits', 'syllabus_file', 'cover_image', 'created_at'
        ]


class SectionSerializer(serializers.ModelSerializer):
    course_code = serializers.CharField(source='course.code', read_only=True)
    course_name = serializers.CharField(source='course.name', read_only=True)
    term_name = serializers.CharField(source='term.name', read_only=True)
    teacher = UserSerializer(read_only=True)
    enrolled_count = serializers.SerializerMethodField()

    class Meta:
        model = Section
        fields = [
            'id', 'course', 'course_code', 'course_name', 'term', 'term_name',
            'section_number', 'teacher', 'access_code', 'capacity', 'schedule_description',
            'enrolled_count'
        ]

    def get_enrolled_count(self, obj):
        return obj.enrollments.filter(status=Enrollment.Status.ACTIVE).count()


class EnrollmentSerializer(serializers.ModelSerializer):
    section = SectionSerializer(read_only=True)
    student = UserSerializer(read_only=True)

    class Meta:
        model = Enrollment
        fields = ['id', 'student', 'section', 'enrolled_at', 'status', 'final_score']


class EnrollByCodeSerializer(serializers.Serializer):
    access_code = serializers.CharField(required=True)
