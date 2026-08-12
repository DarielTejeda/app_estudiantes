import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/apiClient';
import { Section } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { BookOpen, Plus, Key, Users, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CourseListView: React.FC = () => {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [accessCode, setAccessCode] = useState('');
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [isEnrolling, setIsEnrolling] = useState(false);

  const fetchSections = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/courses/sections/');
      setSections(res.data.results || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrollError(null);
    setIsEnrolling(true);
    try {
      await apiClient.post('/courses/sections/enroll/', { access_code: accessCode });
      setShowEnrollModal(false);
      setAccessCode('');
      fetchSections();
    } catch (err: any) {
      setEnrollError(err.response?.data?.message || 'Código de inscripción inválido o sección llena.');
    } finally {
      setIsEnrolling(false);
    }
  };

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">Mis Cursos e Inscripciones</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Accede a los módulos secuenciales, sílabos y tareas de tus asignaturas inscritas.
          </p>
        </div>

        <Button onClick={() => setShowEnrollModal(true)} leftIcon={<Plus className="w-4 h-4" />}>
          Inscribir Curso con Código
        </Button>
      </div>

      {sections.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-10 h-10 text-brand-500" />}
          title="No tienes cursos inscritos en este período"
          description="Usa el código proporcionado por tu profesor o departamento académico para inscribirte en tu sección."
          action={
            <Button onClick={() => setShowEnrollModal(true)} leftIcon={<Key className="w-4 h-4" />}>
              Ingresar Código de Acceso
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((sec) => (
            <Card key={sec.id} variant="elevated" className="flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Badge variant="info">{sec.course_code}</Badge>
                  <span className="text-xs font-semibold text-slate-400">Sec. {sec.section_number}</span>
                </div>

                <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-slate-100 line-clamp-2">
                  {sec.course_name}
                </h3>

                <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <p className="flex items-center space-x-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>Prof. {sec.teacher?.full_name || 'Sin docente asignado'}</span>
                  </p>
                  <p className="flex items-center space-x-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{sec.schedule_description || 'Horario regular'}</span>
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <span className="text-xs font-mono text-slate-400">Código: {sec.access_code}</span>
                <Link to={`/courses/${sec.id}`}>
                  <Button variant="primary" size="sm">
                    Ver Módulos
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal de Inscripción por Código */}
      <Modal isOpen={showEnrollModal} onClose={() => setShowEnrollModal(false)} title="Inscribirse en una Sección">
        <form onSubmit={handleEnroll} className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ingresa el código único de inscripción (ejemplo: <span className="font-mono text-brand-600 font-bold">SEC-INF302-2026</span>) otorgado por tu departamento.
          </p>

          {enrollError && (
            <div className="p-3 text-xs bg-rose-950/50 border border-rose-800 text-rose-300 rounded-lg">
              {enrollError}
            </div>
          )}

          <Input
            label="Código de Acceso"
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value)}
            placeholder="SEC-INF302-2026"
            leftIcon={<Key className="w-4 h-4" />}
            required
          />

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowEnrollModal(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isEnrolling}>
              Inscribirme Ahora
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
