import React, { useEffect, useState } from 'react';
import { apiClient } from '../../services/apiClient';
import { CalendarEvent } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { Calendar as CalendarIcon, Download, Clock, MapPin } from 'lucide-react';

export const CalendarView: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get('/calendar/').then((res) => {
      setEvents(res.data.results || res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleExportICS = () => {
    const token = localStorage.getItem('access_token');
    const url = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'}/calendar/export/ics/`;
    window.open(`${url}?token=${token}`, '_blank');
  };

  if (loading) return <Skeleton variant="card" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">Calendario Académico Unificado</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Sincroniza todas tus fechas límite, exámenes y clases universitarias.
          </p>
        </div>

        <Button onClick={handleExportICS} variant="outline" leftIcon={<Download className="w-4 h-4" />}>
          Exportar a Google Calendar (.ics)
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((ev) => {
          const isDue = ev.event_type === 'ASSIGNMENT_DUE';
          const typeBadge = isDue ? 'warning' : ev.event_type === 'EXAM' ? 'danger' : 'info';

          return (
            <Card key={ev.id} variant="elevated" className="space-y-3">
              <div className="flex justify-between items-start">
                <Badge variant={typeBadge}>{ev.event_type}</Badge>
                {ev.section_code && <span className="text-xs font-mono text-slate-400">{ev.section_code}</span>}
              </div>

              <h3 className="font-bold font-heading text-slate-900 dark:text-slate-100 text-base">{ev.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{ev.description}</p>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400 space-y-1">
                <div className="flex items-center space-x-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>Inicio: {new Date(ev.start_time).toLocaleString()}</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
