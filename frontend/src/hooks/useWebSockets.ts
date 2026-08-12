import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { Notification } from '../types';

export const useWebSockets = (onNotificationReceived?: (notification: Notification) => void) => {
  const { accessToken, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsHost = import.meta.env.VITE_WS_BASE_URL || `${wsProtocol}//${window.location.hostname}:8000/ws`;
    const wsUrl = `${wsHost}/notifications/`;

    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log('🔗 WebSocket conectado al centro de notificaciones Nexus LMS');
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (onNotificationReceived) {
          onNotificationReceived(data);
        }
      } catch (err) {
        console.error('Error parseando WebSocket notification:', err);
      }
    };

    socket.onerror = (error) => {
      console.error('WebSocket Error:', error);
    };

    socket.onclose = () => {
      console.log('WebSocket desconectado');
    };

    return () => {
      socket.close();
    };
  }, [isAuthenticated, accessToken, onNotificationReceived]);
};
