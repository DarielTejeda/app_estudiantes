import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';
import { StudentGradeSummary, Section } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { GraduationCap, Award, BookOpen } from 'lucide-react';

export const GradebookView: React.FC = () => {
  const { user } = useAuthStore();
  const [studentGrades, setStudentGrades] = useState<StudentGradeSummary[]>([]);
  const [teacherSections, setTeacherSections] = useState<Section[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
  const [matrixData, setMatrixData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const isTeacher = user?.role === 'TEACHER' || user?.role === 'ADMIN';

  useEffect(() => {
    if (!isTeacher) {
      apiClient.get('/grades/my-grades/').then((res) => {
        setStudentGrades(res.data.data || []);
        setLoading(false);
      }).catch(() => setLoading(false));
    } else {
      apiClient.get('/courses/sections/').then((res) => {
        const secs = res.data.results || res.data;
        setTeacherSections(secs);
        if (secs.length > 0) {
          setSelectedSectionId(secs[0].id);
        }
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [isTeacher]);

  useEffect(() => {
    if (isTeacher && selectedSectionId) {
      apiClient.get(`/grades/section/${selectedSectionId}/`).then((res) => {
        setMatrixData(res.data.data);
      }).catch(() => {});
    }
  }, [isTeacher, selectedSectionId]);

  if (loading) return <Skeleton variant="card" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">Libro de Calificaciones (Gradebook)</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isTeacher
            ? 'Revisa y analiza la matriz de rendimiento académico de tus estudiantes por sección.'
            : 'Resumen consolidado de promedios ponderados y notas finales por asignatura.'}
        </p>
      </div>

      {/* Student View */}
      {!isTeacher && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {studentGrades.map((g) => {
            const letterVariant =
              g.letter_grade === 'A' ? 'success' : g.letter_grade === 'B' || g.letter_grade === 'C' ? 'warning' : 'danger';

            return (
              <Card key={g.section_id} variant="elevated" className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <Badge variant="info">{g.course_code}</Badge>
                    <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-slate-100 mt-1">
                      {g.course_name}
                    </h3>
                    <p className="text-xs text-slate-400">Prof. {g.teacher_name}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-extrabold font-heading text-slate-900 dark:text-slate-100">
                      {g.percentage}%
                    </span>
                    <Badge variant={letterVariant} size="sm" className="block mt-1 font-bold">
                      Nota Final: {g.letter_grade}
                    </Badge>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div>
                    <span className="block font-semibold">Tareas Completadas:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {g.assignments_completed} / {g.total_assignments}
                    </span>
                  </div>
                  <div>
                    <span className="block font-semibold">Puntos Obtenidos:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {g.total_obtained} / {g.total_possible} pts
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Teacher View: Section Matrix */}
      {isTeacher && (
        <div className="space-y-6">
          <div className="flex items-center space-x-4">
            <label className="text-xs font-semibold uppercase text-slate-500">Seleccionar Sección:</label>
            <select
              value={selectedSectionId || ''}
              onChange={(e) => setSelectedSectionId(Number(e.target.value))}
              className="p-2 bg-white dark:bg-navy-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
            >
              {teacherSections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.course_code} - Sec. {sec.section_number} ({sec.course_name})
                </option>
              ))}
            </select>
          </div>

          {matrixData && (
            <Card padding="none" className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300 uppercase text-[11px] font-bold">
                  <tr>
                    <th className="p-4">Estudiante</th>
                    {matrixData.assignments.map((a: any) => (
                      <th key={a.id} className="p-4 text-center">
                        {a.title} ({a.max_score} pts)
                      </th>
                    ))}
                    <th className="p-4 text-center">Promedio</th>
                    <th className="p-4 text-center">Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {matrixData.students_gradebook.map((s: any) => (
                    <tr key={s.student_id} className="hover:bg-slate-50 dark:hover:bg-navy-950/40">
                      <td className="p-4 font-bold text-slate-900 dark:text-slate-100">
                        {s.student_name}
                        <span className="block text-xs font-normal text-slate-400">{s.student_email}</span>
                      </td>
                      {matrixData.assignments.map((a: any) => (
                        <td key={a.id} className="p-4 text-center font-mono font-medium">
                          {s.grades_by_assignment[a.id] !== null ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                              {s.grades_by_assignment[a.id]}
                            </span>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-600">-</span>
                          )}
                        </td>
                      ))}
                      <td className="p-4 text-center font-extrabold text-slate-900 dark:text-slate-100">
                        {s.overall_percentage}%
                      </td>
                      <td className="p-4 text-center font-bold">
                        <Badge variant={s.letter_grade === 'A' ? 'success' : s.letter_grade === 'F' ? 'danger' : 'warning'}>
                          {s.letter_grade}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
