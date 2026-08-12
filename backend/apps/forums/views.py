from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import ForumTopic, ForumPost, ForumReaction
from .serializers import ForumTopicSerializer, ForumPostSerializer, ForumReactionSerializer

class ForumTopicViewSet(viewsets.ModelViewSet):
    serializer_class = ForumTopicSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        section_id = self.request.query_params.get('section_id')
        queryset = ForumTopic.objects.select_related('author', 'section').all()
        if section_id:
            queryset = queryset.filter(section_id=section_id)
        return queryset

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=['get'])
    def posts(self, request, pk=None):
        topic = self.get_object()
        top_posts = topic.posts.filter(parent_post__isnull=True).select_related('author').prefetch_related('replies', 'reactions')
        serializer = ForumPostSerializer(top_posts, many=True, context={'request': request})
        return Response({'success': True, 'results': serializer.data})


class ForumPostViewSet(viewsets.ModelViewSet):
    serializer_class = ForumPostSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = ForumPost.objects.all()

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class ReactToPostView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, post_id):
        reaction_type = request.data.get('reaction_type', 'LIKE')
        try:
            post = ForumPost.objects.get(id=post_id)
            reaction, created = ForumReaction.objects.update_or_create(
                post=post,
                user=request.user,
                defaults={'reaction_type': reaction_type}
            )
            return Response({
                'success': True,
                'message': 'Reacción registrada.',
                'data': ForumReactionSerializer(reaction).data
            })
        except ForumPost.DoesNotExist:
            return Response({'success': False, 'message': 'Publicación no encontrada.'}, status=status.HTTP_404_NOT_FOUND)
