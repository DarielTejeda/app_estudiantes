from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AcademicTermViewSet,
    DepartmentViewSet,
    CourseViewSet,
    SectionViewSet,
    EnrollByCodeView
)

router = DefaultRouter()
router.register('terms', AcademicTermViewSet, basename='academic-term')
router.register('departments', DepartmentViewSet, basename='department')
router.register('sections', SectionViewSet, basename='section')
router.register('', CourseViewSet, basename='course')

urlpatterns = [
    path('sections/enroll/', EnrollByCodeView.as_view(), name='section_enroll'),
    path('', include(router.urls)),
]
