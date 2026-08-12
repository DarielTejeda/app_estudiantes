from rest_framework import serializers
from .models import Assignment, Rubric, RubricCriterion, Submission, SubmissionFile, Grade
from apps.accounts.serializers import UserSerializer

class RubricCriterionSerializer(serializers.ModelSerializer):
    class Meta:
        model = RubricCriterion
        fields = ['id', 'description', 'max_points', 'order']


class RubricSerializer(serializers.ModelSerializer):
    criteria = RubricCriterionSerializer(many=True, read_only=True)

    class Meta:
        model = Rubric
        fields = ['id', 'title', 'total_points', 'criteria']


class AssignmentSerializer(serializers.ModelSerializer):
    rubric = RubricSerializer(read_only=True)
    section_code = serializers.CharField(source='section.course.code', read_only=True)
    section_name = serializers.CharField(source='section.course.name', read_only=True)
    user_submission = serializers.SerializerMethodField()

    class Meta:
        model = Assignment
        fields = [
            'id', 'section', 'section_code', 'section_name', 'module', 'title',
            'description', 'due_date', 'max_score', 'submission_type',
            'allowed_extensions', 'max_attempts', 'is_published', 'created_at',
            'rubric', 'user_submission'
        ]

    def get_user_submission(self, obj):
        request = self.context.get('request')
        if request and request.user and request.user.is_authenticated:
            latest_submission = obj.submissions.filter(student=request.user).order_by('-attempt_number').first()
            if latest_submission:
                return SubmissionSerializer(latest_submission).data
        return None


class SubmissionFileSerializer(serializers.ModelSerializer):
    file_url = serializers.CharField(source='file.url', read_only=True)

    class Meta:
        model = SubmissionFile
        fields = ['id', 'filename', 'file_url', 'uploaded_at']


class GradeSerializer(serializers.ModelSerializer):
    grader_name = serializers.CharField(source='grader.get_full_name', read_only=True)

    class Meta:
        model = Grade
        fields = ['id', 'grader', 'grader_name', 'score', 'feedback_text', 'graded_at']


class SubmissionSerializer(serializers.ModelSerializer):
    student = UserSerializer(read_only=True)
    files = SubmissionFileSerializer(many=True, read_only=True)
    grade = GradeSerializer(read_only=True)
    assignment_title = serializers.CharField(source='assignment.title', read_only=True)

    class Meta:
        model = Submission
        fields = [
            'id', 'assignment', 'assignment_title', 'student', 'submitted_at',
            'attempt_number', 'submission_text', 'submission_url', 'status',
            'files', 'grade'
        ]


class CreateSubmissionSerializer(serializers.Serializer):
    submission_text = serializers.CharField(required=False, allow_blank=True)
    submission_url = serializers.URLField(required=False, allow_blank=True)


class GradeSubmissionSerializer(serializers.Serializer):
    score = serializers.DecimalField(max_digits=5, decimal_places=2, required=True)
    feedback_text = serializers.CharField(required=False, allow_blank=True)
