from .models import StudentProgress, ModuleItem, CourseModule

class ModuleService:
    @staticmethod
    def mark_item_completed(student, item_id):
        item = ModuleItem.objects.get(id=item_id)
        progress, created = StudentProgress.objects.get_or_create(
            student=student,
            module_item=item,
            defaults={'is_completed': True}
        )
        return progress

    @staticmethod
    def get_progress_summary(student, section_id):
        total_items = ModuleItem.objects.filter(module__section_id=section_id, is_published=True).count()
        if total_items == 0:
            return {'total': 0, 'completed': 0, 'percentage': 100.0}

        completed_items = StudentProgress.objects.filter(
            student=student,
            module_item__module__section_id=section_id,
            is_completed=True
        ).count()

        percentage = round((completed_items / total_items) * 100, 1)
        return {
            'total': total_items,
            'completed': completed_items,
            'percentage': percentage
        }
