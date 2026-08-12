import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { apiClient } from '../../services/apiClient';
import { Section, Assignment, StudentGradeSummary } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { BookOpen, FileCheck2, Clock, GraduationCap, ArrowRight, Calendar as CalendarIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardView: React.FC = () => {
  const { user } = useAuthStore();
  const [sections, setSections] = useState<Section[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [gradeSummary, setGradeSummary] = useState<StudentGradeSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [secRes, assRes, gradeRes] = await Promise.all([
          apiClient.get('/courses/sections/'),
          apiClient.get('/assignments/'),
          apiClient.get('/grades/my-grades/'),
        ]);

        setSections(secRes.data.results || secRes.data);
        setAssignments(assRes.data.results || assRes.data);
        setGradeSummary(gradeRes.data.data || []);
      } catch (err) {
        console.error('Error cargando Dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton variant="card" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton variant="card" />
          <Skeleton variant="card" />
          <Skeleton variant="card" />
        </div>
      </div>
    );
  }

  const upcomingAssignments = assignments.filter((a) => new Date(a.due_date) > new Date()).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-900 via-brand-900 to-indigo-950 p-8 text-white shadow-xl border border-slate-800">
        <div className="relative z-10 max-w-2xl space-y-2">
          <Badge variant="info" className="mb-2">
            Período Académico 2026-C1
          </Badge>
          <h1 className="text-3xl font-extrabold font-heading tracking-tight">
            ¡Bienvenido de nuevo, {user?.first_name}!
          </h1>
          <p className="text-sm text-slate-300">
            Tienes <span className="font-bold text-amber-400">{upcomingAssignments.length} entregas pendientes</span> para esta semana. Revisa tus módulos y calificaciones en tiempo real.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Cursos Inscritos</p>
            <h3 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">{sections.length}</h3>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Pendientes por Entregar</p>
            <h3 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">{upcomingAssignments.length}</h3>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
            <FileCheck2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Tareas Asignadas</p>
            <h3 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">{assignments.length}</h3>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Calificaciones Registradas</p>
            <h3 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">
              {gradeSummary.length > 0 ? `${gradeSummary[0].percentage}%` : '100%'}
            </h3>
          </div>
        </Card>
      </div>

      {/* Main Grid: Courses List & Upcoming Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Courses Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-slate-100">Mis Cursos Activos</h2>
            <Link to="/courses" className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center">
              <span>Ver todos</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sections.map((sec) => (
              <Card key={sec.id} variant="elevated" className="flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <Badge variant="info">{sec.course_code}</Badge>
                    <span className="text-xs text-slate-400 font-medium">Sec. {sec.section_number}</span>
                  </div>
                  <h3 className="font-bold font-heading text-slate-900 dark:text-slate-100 text-base line-clamp-1">
                    {sec.course_name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Prof. {sec.teacher?.full_name || 'Sin docente asignado'}
                  </p>
                  <p className="text-xs text-slate-400 line-clamp-1">
                    📍 {sec.schedule_description || 'Horario virtual'}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <span className="text-xs text-slate-400 font-medium">{sec.enrolled_count} inscritos</span>
                  <Link to={`/courses/${sec.id}`}>
                    <Button variant="outline" size="sm">
                      Ingresar al Curso
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Right: Upcoming Deadlines */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-slate-100">Próximas Entregas</h2>
          <Card padding="sm" className="divide-y divide-slate-100 dark:divide-slate-800">
            {upcomingAssignments.length === 0 ? (
              <p className="p-4 text-xs text-slate-400 text-center">No tienes entregas pendientes esta semana.</p>
            ) : (
              upcomingAssignments.map((ass) => (
                <div key={ass.id} className="p-3.5 space-y-1.5 hover:bg-slate-50 dark:hover:bg-navy-800 transition-colors">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold uppercase text-brand-600 dark:text-brand-400">{ass.section_code}</span>
                    <Badge variant="warning" size="sm">
                      Max {ass.max_score} pts
                    </Badge>
                  </div>
                  <Link to={`/assignments/${ass.id}`} className="block font-bold text-xs text-slate-900 dark:text-slate-100 hover:underline">
                    {ass.title}
                  </Link>
                  <div className="flex items-center text-[11px] text-slate-400 space-x-1">
                    <CalendarIcon className="w-3.5 h-3.5 text-amber-500" />
                    <span>Límite: {new Date(ass.due_date).toLocaleDateString()} {new Date(ass.due_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
