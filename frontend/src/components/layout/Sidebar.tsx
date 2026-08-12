import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import {
  LayoutDashboard,
  BookOpen,
  FileCheck2,
  GraduationCap,
  Calendar,
  MessageSquare,
  Mail,
  ShieldCheck,
  LogOut,
  Sparkles,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { sidebarOpen } = useUIStore();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Mis Cursos', path: '/courses', icon: BookOpen },
    { label: 'Asignaciones', path: '/assignments', icon: FileCheck2 },
    { label: 'Calificaciones', path: '/grades', icon: GraduationCap },
    { label: 'Calendario', path: '/calendar', icon: Calendar },
    { label: 'Foros de Discusión', path: '/forums', icon: MessageSquare },
    { label: 'Mensajería', path: '/messages', icon: Mail },
  ];

  if (user?.role === 'ADMIN') {
    navItems.push({ label: 'Administración', path: '/admin', icon: ShieldCheck });
  }

  if (!sidebarOpen) return null;

  return (
    <aside className="w-64 bg-navy-900 text-slate-300 flex flex-col border-r border-slate-800 shrink-0 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800 space-x-3">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-500 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-heading font-bold text-base text-white tracking-wide leading-none">NEXUS</h1>
          <span className="text-[10px] uppercase font-semibold text-brand-400 tracking-wider">Academic LMS</span>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer Profile & Logout */}
      <div className="p-4 border-t border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-3 overflow-hidden">
          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm font-bold text-brand-400 shrink-0">
            {user?.first_name?.[0] || 'U'}
          </div>
          <div className="truncate">
            <p className="text-xs font-bold text-white truncate">{user?.full_name}</p>
            <p className="text-[10px] text-slate-400 capitalize">{user?.role?.toLowerCase()}</p>
          </div>
        </div>
        <button
          onClick={logout}
          title="Cerrar sesión"
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
