import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/apiClient';
import { Assignment } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { FileCheck2, Calendar, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AssignmentListView: React.FC = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get('/assignments/').then((res) => {
      setAssignments(res.data.results || res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton variant="card" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">Asignaciones y Tareas</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Consulta y entrega tus asignaciones académicas dentro de los plazos fijados.
        </p>
      </div>

      <div className="space-y-4">
        {assignments.map((ass) => {
          const isOverdue = new Date(ass.due_date) < new Date();
          const submission = ass.user_submission;

          return (
            <Card key={ass.id} padding="md" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center space-x-2">
                  <Badge variant="info">{ass.section_code}</Badge>
                  <span className="text-xs font-semibold text-slate-400">{ass.section_name}</span>
                </div>
                <h3 className="font-bold text-base font-heading text-slate-900 dark:text-slate-100">{ass.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{ass.description}</p>
                <div className="flex items-center space-x-4 text-xs text-slate-400 pt-1">
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-500" />
                    <span>Límite: {new Date(ass.due_date).toLocaleString()}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Award className="w-3.5 h-3.5 text-brand-500" />
                    <span>Puntuación Máxima: {ass.max_score} pts</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3 shrink-0">
                {submission ? (
                  submission.grade ? (
                    <Badge variant="success" size="md">
                      Nota: {submission.grade.score} / {ass.max_score} pts
                    </Badge>
                  ) : (
                    <Badge variant="warning" size="md">
                      Entregado (Pendiente de Nota)
                    </Badge>
                  )
                ) : isOverdue ? (
                  <Badge variant="danger" size="md">
                    Plazo Vencido
                  </Badge>
                ) : (
                  <Badge variant="neutral" size="md">
                    Sin Entregar
                  </Badge>
                )}

                <Link to={`/assignments/${ass.id}`}>
                  <Button variant="primary" size="sm">
                    Ver Tarea
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
