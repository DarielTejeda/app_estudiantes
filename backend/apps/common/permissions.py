from rest_framework.permissions import BasePermission

class IsAdminUserRole(BasePermission):
    """Permite el acceso únicamente a usuarios administradores."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (request.user.role == 'ADMIN' or request.user.is_superuser))

class IsTeacherUserRole(BasePermission):
    """Permite el acceso únicamente a profesores."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'TEACHER')

class IsStudentUserRole(BasePermission):
    """Permite el acceso únicamente a estudiantes."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'STUDENT')

class IsCourseTeacher(BasePermission):
    """Política: Verifica si el usuario es el docente asignado a la sección del curso."""
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.role == 'ADMIN' or request.user.is_superuser:
            return True
        
        # Evaluar según el tipo de objeto
        if hasattr(obj, 'teacher'):
            return obj.teacher == request.user
        elif hasattr(obj, 'section') and hasattr(obj.section, 'teacher'):
            return obj.section.teacher == request.user
        elif hasattr(obj, 'assignment') and hasattr(obj.assignment, 'section'):
            return obj.assignment.section.teacher == request.user
        return False

class IsSubmissionOwnerOrTeacher(BasePermission):
    """Política: El estudiante dueño de la entrega o el profesor del curso tienen permiso."""
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.role == 'ADMIN' or request.user.is_superuser:
            return True
        
        is_owner = (obj.student == request.user)
        is_teacher = (hasattr(obj, 'assignment') and obj.assignment.section.teacher == request.user)
        return is_owner or is_teacher
