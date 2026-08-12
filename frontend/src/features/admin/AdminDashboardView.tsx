import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/apiClient';
import { SystemStats } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Users, GraduationCap, BookOpen, FileCheck2, ShieldCheck, Activity } from 'lucide-react';

export const AdminDashboardView: React.FC = () => {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get('/administration/stats/').then((res) => {
      setStats(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading || !stats) return <Skeleton variant="card" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">Panel de Administración Institucional</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Métricas consolidadas de rendimiento académico, docentes y estudiantes activos.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-brand-50 text-brand-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Total Estudiantes</p>
            <h3 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">{stats.total_students}</h3>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Docentes Titulares</p>
            <h3 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">{stats.total_teachers}</h3>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Cursos Registrados</p>
            <h3 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">{stats.total_courses}</h3>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Tasa de Aprobación</p>
            <h3 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">{stats.pass_rate_percentage}%</h3>
          </div>
        </Card>
      </div>

      <Card padding="lg" className="space-y-4">
        <h3 className="text-base font-bold font-heading text-slate-900 dark:text-slate-100">
          Resumen de Carga y Entregas
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium">
          <div className="p-4 bg-slate-50 dark:bg-navy-950 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 block uppercase font-bold">Secciones en el Período</span>
            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">{stats.total_sections}</span>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-navy-950 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 block uppercase font-bold">Inscripciones Totales</span>
            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">{stats.total_enrollments}</span>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-navy-950 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 block uppercase font-bold">Tareas Entregadas</span>
            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">{stats.total_submissions}</span>
          </div>
        </div>
      </Card>
    </div>
  );
};
