from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User, StudentProfile, TeacherProfile

class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = ['student_code', 'career', 'enrollment_year']


class TeacherProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeacherProfile
        fields = ['employee_code', 'department_name', 'specialty']


class UserSerializer(serializers.ModelSerializer):
    student_profile = StudentProfileSerializer(read_only=True)
    teacher_profile = TeacherProfileSerializer(read_only=True)
    full_name = serializers.CharField(source='get_full_name', read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name', 'full_name',
            'role', 'avatar', 'bio', 'phone', 'is_active', 'date_joined',
            'student_profile', 'teacher_profile'
        ]
        read_only_fields = ['id', 'email', 'role', 'is_active', 'date_joined']


class RegisterUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    student_code = serializers.CharField(required=False, write_only=True)
    career = serializers.CharField(required=False, write_only=True)
    employee_code = serializers.CharField(required=False, write_only=True)
    department_name = serializers.CharField(required=False, write_only=True)

    class Meta:
        model = User
        fields = [
            'email', 'username', 'first_name', 'last_name', 'password', 'role',
            'bio', 'phone', 'student_code', 'career', 'employee_code', 'department_name'
        ]


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        user = self.user
        data['user'] = {
            'id': user.id,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'full_name': user.get_full_name(),
            'role': user.role,
            'avatar': user.avatar.url if user.avatar else None,
        }
        return data
