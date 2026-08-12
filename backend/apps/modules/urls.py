from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    CourseModuleViewSet,
    ModuleItemViewSet,
    CompleteItemView,
    SectionProgressView
)

router = DefaultRouter()
router.register('items', ModuleItemViewSet, basename='module-item')
router.register('', CourseModuleViewSet, basename='course-module')

urlpatterns = [
    path('items/<int:item_id>/complete/', CompleteItemView.as_view(), name='complete_item'),
    path('sections/<int:section_id>/progress/', SectionProgressView.as_view(), name='section_progress'),
    path('', include(router.urls)),
]
