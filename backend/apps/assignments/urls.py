from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AssignmentViewSet,
    SubmitAssignmentView,
    GradeSubmissionView
)

router = DefaultRouter()
router.register('', AssignmentViewSet, basename='assignment')

urlpatterns = [
    path('<int:assignment_id>/submit/', SubmitAssignmentView.as_view(), name='assignment_submit'),
    path('submissions/<int:submission_id>/grade/', GradeSubmissionView.as_view(), name='submission_grade'),
    path('', include(router.urls)),
]
