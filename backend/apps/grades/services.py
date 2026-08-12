from django.db.models import Avg, Sum
from apps.assignments.models import Assignment, Submission, Grade
from apps.courses.models import Enrollment, Section
from .models import StudentFinalGrade

class GradebookService:
    @staticmethod
    def calculate_letter_grade(score):
        if score >= 90:
            return 'A'
        elif score >= 80:
            return 'B'
        elif score >= 70:
            return 'C'
        else:
            return 'F'

    @staticmethod
    def get_student_summary(student):
        enrollments = Enrollment.objects.filter(student=student, status=Enrollment.Status.ACTIVE).select_related('section__course', 'section__teacher')
        results = []

        for enrollment in enrollments:
            section = enrollment.section
            assignments = Assignment.objects.filter(section=section, is_published=True)
            total_max = sum(a.max_score for a in assignments)
            
            # Obtener calificaciones obtenidas
            submissions = Submission.objects.filter(
                assignment__section=section,
                student=student,
                status=Submission.Status.GRADED
            ).select_related('grade', 'assignment')

            total_obtained = sum(s.grade.score for s in submissions if hasattr(s, 'grade'))

            percentage = round((float(total_obtained) / float(total_max) * 100), 2) if total_max > 0 else 0.0
            letter = GradebookService.calculate_letter_grade(percentage)

            results.append({
                'section_id': section.id,
                'course_code': section.course.code,
                'course_name': section.course.name,
                'teacher_name': section.teacher.get_full_name() if section.teacher else 'Sin asignación',
                'assignments_completed': len(submissions),
                'total_assignments': len(assignments),
                'total_obtained': float(total_obtained),
                'total_possible': float(total_max),
                'percentage': percentage,
                'letter_grade': letter
            })

        return results

    @staticmethod
    def get_section_gradebook_matrix(section_id):
        section = Section.objects.get(id=section_id)
        enrollments = Enrollment.objects.filter(section=section, status=Enrollment.Status.ACTIVE).select_related('student')
        assignments = Assignment.objects.filter(section=section, is_published=True).order_by('id')

        matrix = []
        for enrollment in enrollments:
            student = enrollment.student
            student_grades = {}
            total_earned = 0
            total_possible = 0

            for a in assignments:
                sub = Submission.objects.filter(assignment=a, student=student, status=Submission.Status.GRADED).first()
                if sub and hasattr(sub, 'grade'):
                    score = float(sub.grade.score)
                    student_grades[a.id] = score
                    total_earned += score
                else:
                    student_grades[a.id] = None
                total_possible += float(a.max_score)

            overall_pct = round((total_earned / total_possible * 100), 2) if total_possible > 0 else 0.0

            matrix.append({
                'student_id': student.id,
                'student_name': student.get_full_name(),
                'student_email': student.email,
                'grades_by_assignment': student_grades,
                'total_earned': total_earned,
                'total_possible': total_possible,
                'overall_percentage': overall_pct,
                'letter_grade': GradebookService.calculate_letter_grade(overall_pct)
            })

        return {
            'section_id': section.id,
            'course_name': section.course.name,
            'assignments': [{'id': a.id, 'title': a.title, 'max_score': float(a.max_score)} for a in assignments],
            'students_gradebook': matrix
        }
