from django.db import models
from django.conf import settings
from apps.courses.models import Section
from apps.modules.models import CourseModule

class ForumTopic(models.Model):
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='forum_topics')
    module = models.ForeignKey(CourseModule, on_delete=models.SET_NULL, null=True, blank=True, related_name='forum_topics')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_topics')
    title = models.CharField('Título de la Discusión', max_length=200)
    content = models.TextField('Contenido Inicial / Pregunta')
    is_pinned = models.BooleanField('Fijado', default=False)
    is_locked = models.BooleanField('Bloqueado para Respuestas', default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Tema de Foro'
        verbose_name_plural = 'Temas de Foros'
        ordering = ['-is_pinned', '-created_at']

    def __str__(self):
        return f"{self.title} ({self.section})"


class ForumPost(models.Model):
    topic = models.ForeignKey(ForumTopic, on_delete=models.CASCADE, related_name='posts')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='forum_posts')
    parent_post = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')
    content = models.TextField('Respuesta / Comentario')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Publicación de Foro'
        verbose_name_plural = 'Publicaciones de Foros'
        ordering = ['created_at']

    def __str__(self):
        return f"Respuesta de {self.author.get_full_name()} en {self.topic.title}"


class ForumReaction(models.Model):
    class ReactionType(models.TextChoices):
        LIKE = 'LIKE', 'Me Gusta'
        HEART = 'HEART', 'Me Encanta'
        HELPFUL = 'HELPFUL', 'Útil / Resuelto'

    post = models.ForeignKey(ForumPost, on_delete=models.CASCADE, related_name='reactions')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='forum_reactions')
    reaction_type = models.CharField('Reacción', max_length=20, choices=ReactionType.choices, default=ReactionType.LIKE)

    class Meta:
        verbose_name = 'Reacción de Foro'
        verbose_name_plural = 'Reacciones de Foros'
        unique_together = ('post', 'user')

    def __str__(self):
        return f"{self.user.get_full_name()} -> {self.reaction_type}"
