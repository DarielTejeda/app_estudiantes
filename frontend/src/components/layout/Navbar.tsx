import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { useWebSockets } from '../../hooks/useWebSockets';
import { Notification } from '../../types';
import { apiClient } from '../../services/apiClient';
import {
  Menu,
  Sun,
  Moon,
  Bell,
  User as UserIcon,
  CheckCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const { user } = useAuthStore();
  const { theme, toggleTheme, toggleSidebar } = useUIStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotificationsPopover, setShowNotificationsPopover] = useState(false);

  // Cargar notificaciones al montar
  React.useEffect(() => {
    if (!user) return;
    apiClient.get('/notifications/').then((res) => {
      const list = res.data.results || res.data;
      setNotifications(list);
      setUnreadCount(list.filter((n: Notification) => !n.is_read).length);
    }).catch(() => {});
  }, [user]);

  // Recibir notificaciones en vivo vía WebSocket
  useWebSockets((newNotif) => {
    setNotifications((prev) => [newNotif, ...prev]);
    setUnreadCount((prev) => prev + 1);
  });

  const markAllAsRead = async () => {
    try {
      await apiClient.post('/notifications/read-all/');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="h-16 bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center space-x-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
          Período Académico 2026-C1
        </span>
      </div>

      <div className="flex items-center space-x-3">
        {/* Toggle Theme */}
        <button
          onClick={toggleTheme}
          title="Cambiar tema claro/oscuro"
          className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
        >
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotificationsPopover(!showNotificationsPopover)}
            className="relative p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-academic-rose text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotificationsPopover && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950">
                <span className="text-sm font-bold font-heading text-slate-900 dark:text-slate-100">Notificaciones</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center space-x-1 font-medium"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Marcar todas leídas</span>
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No tienes notificaciones por el momento.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3.5 text-xs transition-colors ${
                        notif.is_read ? 'opacity-70 bg-white dark:bg-navy-900' : 'bg-brand-50/50 dark:bg-brand-950/20 font-medium'
                      }`}
                    >
                      <p className="font-bold text-slate-900 dark:text-slate-100">{notif.title}</p>
                      <p className="text-slate-600 dark:text-slate-300 mt-0.5">{notif.message}</p>
                      <span className="text-[10px] text-slate-400 block mt-1">
                        {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Direct Link */}
        <Link
          to="/profile"
          className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
            {user?.first_name?.[0] || 'U'}
          </div>
          <div className="hidden md:block text-left">
            <span className="block text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
              {user?.first_name}
            </span>
            <span className="block text-[10px] text-slate-500 capitalize">{user?.role?.toLowerCase()}</span>
          </div>
        </Link>
      </div>
    </header>
  );
};
