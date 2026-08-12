from rest_framework import serializers
from .models import CourseGradeWeight, StudentFinalGrade

class CourseGradeWeightSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseGradeWeight
        fields = ['id', 'section', 'category_name', 'weight_percentage']


class StudentFinalGradeSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentFinalGrade
        fields = ['id', 'student', 'section', 'calculated_grade', 'letter_grade', 'updated_at']
