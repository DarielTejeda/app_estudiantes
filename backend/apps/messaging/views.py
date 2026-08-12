from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q

from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer
from apps.accounts.models import User

class ConversationViewSet(viewsets.ModelViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(participants=self.request.user)

    @action(detail=True, methods=['get'])
    def messages(self, request, pk=None):
        conv = self.get_object()
        serializer = MessageSerializer(conv.messages.all(), many=True)
        return Response({'success': True, 'results': serializer.data})

    @action(detail=False, methods=['post'])
    def start_with_user(self, request):
        target_user_id = request.data.get('user_id')
        try:
            target_user = User.objects.get(id=target_user_id)
        except User.DoesNotExist:
            return Response({'success': False, 'message': 'Usuario no encontrado.'}, status=status.HTTP_404_NOT_FOUND)

        # Buscar si ya existe la conversación entre ambos
        existing = Conversation.objects.filter(participants=request.user).filter(participants=target_user).first()
        if not existing:
            existing = Conversation.objects.create()
            existing.participants.add(request.user, target_user)

        return Response({
            'success': True,
            'data': ConversationSerializer(existing).data
        })


class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = Message.objects.all()

    def perform_create(self, serializer):
        msg = serializer.save(sender=self.request.user)
        msg.conversation.save() # actualizar updated_at
