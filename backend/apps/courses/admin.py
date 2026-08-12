from django.contrib import admin
from .models import AcademicTerm, Department, Course, Section, Enrollment

@admin.register(AcademicTerm)
class AcademicTermAdmin(admin.ModelAdmin):
    list_display = ('name', 'start_date', 'end_date', 'is_active')
    list_filter = ('is_active',)

@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ('code', 'name')

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'department', 'credits')
    search_fields = ('code', 'name')

@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ('course', 'section_number', 'term', 'teacher', 'access_code', 'capacity')
    search_fields = ('access_code', 'course__code')

@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ('student', 'section', 'enrolled_at', 'status', 'final_score')
    list_filter = ('status',)
