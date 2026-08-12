from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = 'STUDENT', 'Estudiante'
        TEACHER = 'TEACHER', 'Profesor'
        ADMIN = 'ADMIN', 'Administrador'

    email = models.EmailField('Correo Electrónico', unique=True)
    role = models.CharField('Rol de Usuario', max_length=20, choices=Role.choices, default=Role.STUDENT)
    avatar = models.ImageField('Foto de Perfil', upload_to='avatars/', null=True, blank=True)
    bio = models.TextField('Biografía Corta', max_length=500, blank=True)
    phone = models.CharField('Teléfono', max_length=20, blank=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']

    class Meta:
        verbose_name = 'Usuario'
        verbose_name_plural = 'Usuarios'
        ordering = ['first_name', 'last_name']

    def __str__(self):
        return f"{self.get_full_name()} ({self.email}) - {self.get_role_display()}"


class StudentProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile')
    student_code = models.CharField('Matrícula / Código Estudiantil', max_length=30, unique=True)
    career = models.CharField('Carrera Universitaria', max_length=150)
    enrollment_year = models.IntegerField('Año de Ingreso', default=2026)

    class Meta:
        verbose_name = 'Perfil de Estudiante'
        verbose_name_plural = 'Perfiles de Estudiantes'

    def __str__(self):
        return f"Estudiante {self.student_code} - {self.user.get_full_name()}"


class TeacherProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='teacher_profile')
    employee_code = models.CharField('Código de Empleado', max_length=30, unique=True)
    department_name = models.CharField('Departamento / Facultad', max_length=150)
    specialty = models.CharField('Especialidad', max_length=150, blank=True)

    class Meta:
        verbose_name = 'Perfil de Profesor'
        verbose_name_plural = 'Perfiles de Profesores'

    def __str__(self):
        return f"Prof. {self.user.get_full_name()} ({self.employee_code})"
