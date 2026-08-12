from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ForumTopicViewSet, ForumPostViewSet, ReactToPostView

router = DefaultRouter()
router.register('posts', ForumPostViewSet, basename='forum-post')
router.register('topics', ForumTopicViewSet, basename='forum-topic')

urlpatterns = [
    path('posts/<int:post_id>/react/', ReactToPostView.as_view(), name='forum_post_react'),
    path('', include(router.urls)),
]
