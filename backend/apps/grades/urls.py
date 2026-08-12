from django.urls import path
from .views import MyGradesView, SectionGradebookView

urlpatterns = [
    path('my-grades/', MyGradesView.as_view(), name='my_grades'),
    path('section/<int:section_id>/', SectionGradebookView.as_view(), name='section_gradebook'),
]
