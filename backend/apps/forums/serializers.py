from rest_framework import serializers
from .models import ForumTopic, ForumPost, ForumReaction
from apps.accounts.serializers import UserSerializer

class ForumReactionSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)

    class Meta:
        model = ForumReaction
        fields = ['id', 'user', 'user_name', 'reaction_type']


class ForumPostSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    replies = serializers.SerializerMethodField()
    reactions_count = serializers.IntegerField(source='reactions.count', read_only=True)

    class Meta:
        model = ForumPost
        fields = ['id', 'topic', 'author', 'parent_post', 'content', 'created_at', 'replies', 'reactions_count']

    def get_replies(self, obj):
        if obj.replies.exists():
            return ForumPostSerializer(obj.replies.all(), many=True, context=self.context).data
        return []


class ForumTopicSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    posts_count = serializers.IntegerField(source='posts.count', read_only=True)

    class Meta:
        model = ForumTopic
        fields = [
            'id', 'section', 'module', 'author', 'title', 'content',
            'is_pinned', 'is_locked', 'created_at', 'posts_count'
        ]
        read_only_fields = ['author', 'created_at']
