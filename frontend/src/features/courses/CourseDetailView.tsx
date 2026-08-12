import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../../services/apiClient';
import { Section, CourseModule, ModuleItem } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { BookOpen, CheckCircle, Circle, FileText, ExternalLink, Download, Layers } from 'lucide-react';

export const CourseDetailView: React.FC = () => {
  const { sectionId } = useParams<{ sectionId: string }>();
  const [section, setSection] = useState<Section | null>(null);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [progress, setProgress] = useState({ total: 0, completed: 0, percentage: 0 });
  const [activeTab, setActiveTab] = useState<'modules' | 'syllabus'>('modules');
  const [loading, setLoading] = useState(true);

  const loadCourseData = async () => {
    setLoading(true);
    try {
      const [secRes, modRes, progRes] = await Promise.all([
        apiClient.get(`/courses/sections/${sectionId}/`),
        apiClient.get(`/courses/modules/?section_id=${sectionId}`),
        apiClient.get(`/courses/modules/sections/${sectionId}/progress/`),
      ]);
      setSection(secRes.data);
      setModules(modRes.data.results || modRes.data);
      setProgress(progRes.data.data || { total: 0, completed: 0, percentage: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sectionId) loadCourseData();
  }, [sectionId]);

  const handleMarkCompleted = async (itemId: number) => {
    try {
      await apiClient.post(`/courses/modules/items/${itemId}/complete/`);
      loadCourseData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !section) {
    return <Skeleton variant="card" />;
  }

  return (
    <div className="space-y-6">
      {/* Course Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-900 to-indigo-900 p-6 md:p-8 text-white space-y-3 border border-slate-800 shadow-xl">
        <div className="flex justify-between items-start">
          <Badge variant="info">{section.course_code}</Badge>
          <span className="text-xs text-slate-300 font-mono">Sección {section.section_number}</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold font-heading">{section.course_name}</h1>
        <p className="text-xs text-slate-300">Prof. {section.teacher?.full_name || 'Sin docente asignado'}</p>

        {/* Progress Bar */}
        <div className="pt-2 max-w-md space-y-1">
          <div className="flex justify-between text-xs font-semibold text-slate-200">
            <span>Progreso en el Curso</span>
            <span>{progress.percentage}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('modules')}
          className={`pb-3 border-b-2 transition-colors flex items-center space-x-2 ${
            activeTab === 'modules'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Módulos Secuenciales ({modules.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('syllabus')}
          className={`pb-3 border-b-2 transition-colors flex items-center space-x-2 ${
            activeTab === 'syllabus'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Sílabo & Programa</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'modules' ? (
        <div className="space-y-6">
          {modules.map((mod) => (
            <Card key={mod.id} padding="none" className="overflow-hidden">
              <div className="p-4 bg-slate-100 dark:bg-navy-800 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <h3 className="font-bold font-heading text-slate-900 dark:text-slate-100 text-base">{mod.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{mod.description}</p>
                </div>
                <Badge variant="neutral">Módulo {mod.order}</Badge>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {mod.items.map((item) => (
                  <div key={item.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-navy-950/40 transition-colors">
                    <div className="flex items-start space-x-3">
                      <button
                        onClick={() => handleMarkCompleted(item.id)}
                        title="Marcar como completado"
                        className="mt-0.5 text-slate-400 hover:text-emerald-500 transition-colors"
                      >
                        {item.is_completed ? (
                          <CheckCircle className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{item.title}</h4>
                        {item.item_type === 'PAGE' && (
                          <div
                            className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 prose dark:prose-invert max-w-none"
                            dangerouslySetInnerHTML={{ __html: item.content_text }}
                          />
                        )}
                        {item.item_type === 'EXTERNAL_LINK' && (
                          <a
                            href={item.external_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-brand-600 dark:text-brand-400 hover:underline flex items-center space-x-1 mt-1 font-medium"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Abrir recurso externo ({item.external_url})</span>
                          </a>
                        )}
                      </div>
                    </div>

                    {!item.is_completed && (
                      <Button variant="outline" size="sm" onClick={() => handleMarkCompleted(item.id)}>
                        Completar
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-slate-100">Programa Analítico (Sílabo)</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Descarga el archivo PDF oficial del sílabo con los objetivos de aprendizaje, rúbricas de evaluación y calendario institucional.
          </p>
          <div className="p-4 bg-slate-50 dark:bg-navy-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FileText className="w-8 h-8 text-brand-600" />
              <div>
                <p className="font-bold text-sm text-slate-900 dark:text-slate-100">Silabo_{section.course_code}_2026.pdf</p>
                <p className="text-xs text-slate-400">Documento PDF Oficial</p>
              </div>
            </div>
            <Button variant="primary" size="sm" leftIcon={<Download className="w-4 h-4" />}>
              Descargar Sílabo PDF
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
