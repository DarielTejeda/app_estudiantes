import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiClient } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';
import { Assignment, Submission } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Skeleton } from '../../components/ui/Skeleton';
import { Calendar, Upload, Award, FileCheck2, CheckCircle2, MessageSquare } from 'lucide-react';

export const AssignmentDetailView: React.FC = () => {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const { user } = useAuthStore();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submissionsList, setSubmissionsList] = useState<Submission[]>([]);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modal para calificar (Profesor)
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null);
  const [gradeScore, setGradeScore] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState('');
  const [isSavingGrade, setIsSavingGrade] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const assRes = await apiClient.get(`/assignments/${assignmentId}/`);
      setAssignment(assRes.data);

      const subRes = await apiClient.get(`/assignments/${assignmentId}/submissions/`);
      setSubmissionsList(subRes.data.results || subRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (assignmentId) loadData();
  }, [assignmentId]);

  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      if (submissionText) formData.append('submission_text', submissionText);
      if (submissionUrl) formData.append('submission_url', submissionUrl);
      if (selectedFiles) {
        for (let i = 0; i < selectedFiles.length; i++) {
          formData.append('files', selectedFiles[i]);
        }
      }

      await apiClient.post(`/assignments/${assignmentId}/submit/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSubmissionText('');
      setSubmissionUrl('');
      setSelectedFiles(null);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error enviando la entrega.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;
    setIsSavingGrade(true);
    try {
      await apiClient.post(`/assignments/submissions/${gradingSubmission.id}/grade/`, {
        score: parseFloat(gradeScore),
        feedback_text: gradeFeedback,
      });
      setGradingSubmission(null);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error guardando calificación.');
    } finally {
      setIsSavingGrade(false);
    }
  };

  if (loading || !assignment) return <Skeleton variant="card" />;

  const isTeacher = user?.role === 'TEACHER' || user?.role === 'ADMIN';

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <Badge variant="info">{assignment.section_code}</Badge>
            <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">{assignment.title}</h1>
          </div>
          <Badge variant="warning" size="md">
            Puntuación Máxima: {assignment.max_score} pts
          </Badge>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
          {assignment.description}
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-400 border-t border-slate-100 dark:border-slate-800">
          <span className="flex items-center space-x-1">
            <Calendar className="w-4 h-4 text-amber-500" />
            <span>Fecha Límite: {new Date(assignment.due_date).toLocaleString()}</span>
          </span>
          <span className="flex items-center space-x-1">
            <Upload className="w-4 h-4 text-brand-500" />
            <span>Permitido: {assignment.allowed_extensions} (Max {assignment.max_attempts} intentos)</span>
          </span>
        </div>
      </Card>

      {/* Rubric Breakdown Section */}
      {assignment.rubric && (
        <Card padding="md" className="space-y-3">
          <h3 className="text-base font-bold font-heading text-slate-900 dark:text-slate-100 flex items-center space-x-2">
            <Award className="w-5 h-5 text-brand-600" />
            <span>Rúbrica de Evaluación ({assignment.rubric.title})</span>
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {assignment.rubric.criteria.map((crit) => (
              <div key={crit.id} className="py-2.5 flex justify-between items-center">
                <span className="text-slate-700 dark:text-slate-300">{crit.description}</span>
                <span className="font-bold text-slate-900 dark:text-slate-100 font-mono">{crit.max_points} pts</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Student View: Form de Entrega de Tarea */}
      {!isTeacher && (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-slate-100">
            Realizar Entrega de Tarea
          </h3>

          {assignment.user_submission ? (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl space-y-2 text-sm">
              <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-300 font-bold">
                <CheckCircle2 className="w-5 h-5" />
                <span>Ya has realizado la entrega para esta tarea (Intento #{assignment.user_submission.attempt_number})</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Fecha de envío: {new Date(assignment.user_submission.submitted_at).toLocaleString()}
              </p>
              {assignment.user_submission.grade && (
                <div className="pt-2 border-t border-emerald-200 dark:border-emerald-800 text-xs">
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    Nota Obtenida: {assignment.user_submission.grade.score} / {assignment.max_score} pts
                  </p>
                  <p className="text-slate-600 dark:text-slate-400 italic">
                    Feedback: "{assignment.user_submission.grade.feedback_text}"
                  </p>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmitAssignment} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                  Texto de la Entrega / Comentarios
                </label>
                <textarea
                  rows={3}
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                  className="w-full p-3 bg-white dark:bg-navy-950 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  placeholder="Escribe la solución o notas para el docente..."
                />
              </div>

              <Input
                label="Enlace URL (Repositorio GitHub / Google Drive)"
                type="url"
                value={submissionUrl}
                onChange={(e) => setSubmissionUrl(e.target.value)}
                placeholder="https://github.com/usuario/proyecto"
              />

              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                  Adjuntar Archivo ({assignment.allowed_extensions})
                </label>
                <input
                  type="file"
                  onChange={(e) => setSelectedFiles(e.target.files)}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" isLoading={isSubmitting} leftIcon={<Upload className="w-4 h-4" />}>
                  Enviar Entrega Definitiva
                </Button>
              </div>
            </form>
          )}
        </Card>
      )}

      {/* Teacher View: Submissions List to Grade */}
      {isTeacher && (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-slate-100">
            Entregas de los Estudiantes ({submissionsList.length})
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {submissionsList.map((sub) => (
              <div key={sub.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{sub.student.full_name}</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enviado el: {new Date(sub.submitted_at).toLocaleString()} (Intento #{sub.attempt_number})
                  </p>
                  {sub.submission_text && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-navy-950 p-2 rounded border border-slate-200 dark:border-slate-800">
                      "{sub.submission_text}"
                    </p>
                  )}
                  {sub.submission_url && (
                    <a href={sub.submission_url} target="_blank" rel="noreferrer" className="text-xs text-brand-600 dark:text-brand-400 hover:underline block">
                      🔗 Enlace entregado: {sub.submission_url}
                    </a>
                  )}
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  {sub.grade ? (
                    <Badge variant="success" size="md">
                      Nota: {sub.grade.score} / {assignment.max_score} pts
                    </Badge>
                  ) : (
                    <Badge variant="warning" size="md">
                      Pendiente
                    </Badge>
                  )}

                  <Button
                    size="sm"
                    onClick={() => {
                      setGradingSubmission(sub);
                      setGradeScore(sub.grade?.score?.toString() || '');
                      setGradeFeedback(sub.grade?.feedback_text || '');
                    }}
                  >
                    Calificar con Rúbrica
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Modal de Calificación con Rúbrica (Profesor) */}
      <Modal
        isOpen={!!gradingSubmission}
        onClose={() => setGradingSubmission(null)}
        title={`Calificar Entrega: ${gradingSubmission?.student.full_name}`}
      >
        <form onSubmit={handleGradeSubmit} className="space-y-4">
          <Input
            label={`Nota (Max ${assignment.max_score} pts)`}
            type="number"
            step="0.1"
            min="0"
            max={assignment.max_score}
            value={gradeScore}
            onChange={(e) => setGradeScore(e.target.value)}
            required
          />

          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
              Retroalimentación / Comentarios para el Estudiante
            </label>
            <textarea
              rows={3}
              value={gradeFeedback}
              onChange={(e) => setGradeFeedback(e.target.value)}
              className="w-full p-3 bg-white dark:bg-navy-950 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              placeholder="Indica observaciones y sugerencias de mejora..."
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setGradingSubmission(null)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSavingGrade}>
              Guardar Nota y Notificar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
