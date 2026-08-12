from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError, NotFound
from .models import Assignment, Submission, SubmissionFile, Grade

class AssignmentService:
    @staticmethod
    @transaction.atomic
    def create_submission(student, assignment_id, submission_text='', submission_url='', files=None):
        try:
            assignment = Assignment.objects.get(id=assignment_id)
        except Assignment.DoesNotExist:
            raise NotFound('No se encontró la asignación solicitada.')

        # Contar intentos previos
        previous_attempts = Submission.objects.filter(assignment=assignment, student=student).count()
        if previous_attempts >= assignment.max_attempts:
            raise ValidationError(f'Has alcanzado el límite máximo de {assignment.max_attempts} intentos para esta asignación.')

        now = timezone.now()
        status = Submission.Status.LATE if now > assignment.due_date else Submission.Status.SUBMITTED

        submission = Submission.objects.create(
            assignment=assignment,
            student=student,
            attempt_number=previous_attempts + 1,
            submission_text=submission_text,
            submission_url=submission_url,
            status=status
        )

        if files:
            for f in files:
                SubmissionFile.objects.create(
                    submission=submission,
                    file=f,
                    filename=f.name
                )

        return submission

    @staticmethod
    @transaction.atomic
    def grade_submission(grader, submission_id, score, feedback_text=''):
        try:
            submission = Submission.objects.select_related('assignment', 'student').get(id=submission_id)
        except Submission.DoesNotExist:
            raise NotFound('No se encontró la entrega especificada.')

        if score < 0 or score > submission.assignment.max_score:
            raise ValidationError(f'La calificación debe estar entre 0 y {submission.assignment.max_score}.')

        grade, created = Grade.objects.update_or_create(
            submission=submission,
            defaults={
                'grader': grader,
                'score': score,
                'feedback_text': feedback_text,
                'graded_at': timezone.now()
            }
        )

        submission.status = Submission.Status.GRADED
        submission.save()

        # Notificar al estudiante vía servicio de notificaciones
        try:
            from apps.notifications.services import NotificationService
            NotificationService.notify_grade_posted(submission)
        except Exception:
            pass

        return grade
