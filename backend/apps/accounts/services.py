from django.db import transaction
from rest_framework.exceptions import ValidationError
from .models import User, StudentProfile, TeacherProfile

class AuthService:
    @staticmethod
    @transaction.atomic
    def register_user(validated_data):
        email = validated_data.get('email')
        if User.objects.filter(email=email).exists():
            raise ValidationError({'email': 'Ya existe un usuario registrado con este correo electrónico.'})
        
        role = validated_data.get('role', User.Role.STUDENT)
        student_code = validated_data.pop('student_code', None)
        career = validated_data.pop('career', 'Ingeniería de Software')
        employee_code = validated_data.pop('employee_code', None)
        department_name = validated_data.pop('department_name', 'Facultad de Ingeniería')

        username = validated_data.get('username') or email.split('@')[0]
        
        user = User.objects.create_user(
            email=email,
            username=username,
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            password=validated_data.get('password'),
            role=role,
            bio=validated_data.get('bio', ''),
            phone=validated_data.get('phone', '')
        )

        if role == User.Role.STUDENT:
            code = student_code or f"STU-{user.id:05d}"
            StudentProfile.objects.create(
                user=user,
                student_code=code,
                career=career,
                enrollment_year=2026
            )
        elif role == User.Role.TEACHER:
            code = employee_code or f"EMP-{user.id:05d}"
            TeacherProfile.objects.create(
                user=user,
                employee_code=code,
                department_name=department_name
            )

        return user

    @staticmethod
    @transaction.atomic
    def update_profile(user, validated_data):
        for attr, value in validated_data.items():
            if hasattr(user, attr) and attr not in ['id', 'email', 'role']:
                setattr(user, attr, value)
        user.save()
        return user
