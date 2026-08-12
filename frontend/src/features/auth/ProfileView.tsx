import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { apiClient } from '../../services/apiClient';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { User, Phone, Mail, Award, CheckCircle2 } from 'lucide-react';

export const ProfileView: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const [bio, setBio] = useState(user?.bio || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMessage(null);
    try {
      const res = await apiClient.patch('/auth/profile/', { bio, phone });
      setUser(res.data.data);
      setSuccessMessage('Perfil actualizado correctamente.');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-slate-100">Mi Perfil Institucional</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">Gestiona tus datos personales y credenciales académicas.</p>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 rounded-xl flex items-center space-x-2 text-sm font-medium">
          <CheckCircle2 className="w-5 h-5" />
          <span>{successMessage}</span>
        </div>
      )}

      <Card padding="lg" className="space-y-6">
        {/* Header Badge */}
        <div className="flex items-center space-x-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="w-16 h-16 rounded-full bg-brand-600 text-white font-bold text-2xl flex items-center justify-center shadow-lg">
            {user?.first_name?.[0] || 'U'}
          </div>
          <div>
            <h3 className="text-xl font-bold font-heading text-slate-900 dark:text-slate-100">{user?.full_name}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            <span className="inline-block mt-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300">
              Rol: {user?.role}
            </span>
          </div>
        </div>

        {/* Dynamic Profile info */}
        {user?.role === 'STUDENT' && user.student_profile && (
          <div className="p-4 bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-sm">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Award className="w-4 h-4 text-brand-600" />
              <span>Información Académica de Estudiante</span>
            </h4>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <span className="text-xs text-slate-400 uppercase block font-semibold">Matrícula</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{user.student_profile.student_code}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 uppercase block font-semibold">Carrera</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{user.student_profile.career}</span>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Correo Electrónico (No editable)"
            value={user?.email || ''}
            disabled
            leftIcon={<Mail className="w-4 h-4" />}
          />

          <Input
            label="Teléfono de Contacto"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            leftIcon={<Phone className="w-4 h-4" />}
            placeholder="+1 809-555-0199"
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Biografía / Resumen
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 bg-white dark:bg-navy-950 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-slate-100"
              placeholder="Escribe una breve biografía sobre tus intereses académicos y proyectos..."
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" isLoading={isSaving}>
              Guardar Cambios
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
