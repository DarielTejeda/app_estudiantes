import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../services/apiClient';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Sparkles, Mail, Lock } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Ingresa un correo institucional válido.'),
  password: z.string().min(6, 'La contraseña debe contener al menos 6 caracteres.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginView: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'estudiante@unapec.edu.do',
      password: 'Password123!',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMessage(null);
    try {
      const response = await apiClient.post('/auth/login/', values);
      const { access, refresh, user } = response.data;
      setAuth(user, access, refresh);
      navigate('/dashboard');
    } catch (err: any) {
      if (err.response?.data?.message) {
        setErrorMessage(err.response.data.message);
      } else if (err.response?.data?.detail) {
        setErrorMessage(err.response.data.detail);
      } else {
        setErrorMessage('Credenciales inválidas o servidor no disponible.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-700 text-white shadow-xl shadow-brand-500/20 mb-2">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold font-heading text-white tracking-wide">NEXUS LMS</h1>
          <p className="text-xs uppercase font-semibold text-brand-400 tracking-widest">
            Plataforma Estudiantil Universitaria
          </p>
        </div>

        <Card padding="lg" className="border-slate-800 bg-navy-900 text-slate-100 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <h2 className="text-xl font-bold font-heading text-white mb-4">Iniciar Sesión</h2>

            {errorMessage && (
              <div className="p-3 text-xs bg-rose-950/60 border border-rose-800 text-rose-300 rounded-lg">
                {errorMessage}
              </div>
            )}

            <Input
              label="Correo Institucional"
              type="email"
              placeholder="estudiante@unapec.edu.do"
              leftIcon={<Mail className="w-4 h-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              error={errors.password?.message}
              {...register('password')}
            />

            <div className="pt-2">
              <Button type="submit" variant="primary" className="w-full py-3 text-base" isLoading={isSubmitting}>
                Ingresar a la Plataforma
              </Button>
            </div>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-400">
              ¿No tienes credenciales? Solicita tu clave de acceso en la Dirección de Registro Institucional.
            </p>
          </div>
        </Card>

        {/* Quick Credentials Info for Tester */}
        <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300 space-y-1">
          <p className="font-bold text-white mb-1">🔑 Credenciales de demostración rápida:</p>
          <p><span className="text-brand-400">Estudiante:</span> estudiante@unapec.edu.do | Password123!</p>
          <p><span className="text-brand-400">Profesor:</span> profesor@unapec.edu.do | Password123!</p>
          <p><span className="text-brand-400">Admin:</span> admin@unapec.edu.do | Password123!</p>
        </div>
      </div>
    </div>
  );
};
