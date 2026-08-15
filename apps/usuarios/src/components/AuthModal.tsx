import React, { useState } from 'react';
import { supabase } from '@turnofit/shared';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [nombre, setNombre] = useState<string>('');
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setError(null);
    setMensaje(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMensaje(null);
    setCargando(true);

    if (isRegister) {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { nombre } },
      });

      if (signUpError) {
        setError(signUpError.message);
        setCargando(false);
        return;
      }

      // Si el proyecto exige confirmar el email, todavía no hay sesión.
      if (!data.session) {
        setMensaje('Te enviamos un correo para confirmar tu cuenta. Confirmalo y volvé a iniciar sesión.');
        setCargando(false);
        return;
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

      if (signInError) {
        setError(signInError.message);
        setCargando(false);
        return;
      }
    }

    setCargando(false);
    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-4">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-20 flex justify-center"
        >
          <div className="h-48 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
        </div>
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-100"
        >
          ✕
        </button>

        <div className="relative text-center space-y-1">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-sm font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/30">
            TF
          </div>
          <h3 className="pt-2 text-xl font-extrabold text-zinc-100">
            {isRegister ? 'Crear Cuenta' : 'Iniciar Sesión'}
          </h3>
          <p className="text-xs text-zinc-400">
            {isRegister
              ? 'Regístrate para reservar máquinas y anotarte en la cola'
              : 'Accede con tu correo para gestionar tus reservas'}
          </p>
        </div>

        {error && (
          <p className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}
        {mensaje && (
          <p className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-300">
            {mensaje}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {isRegister && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300">Nombre completo</label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Juan Pérez"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-300">Correo electrónico</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="usuario@ejemplo.com"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-300">Contraseña</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-zinc-950 shadow-md shadow-emerald-500/20 hover:bg-emerald-400 active:scale-95 transition-all mt-2 disabled:opacity-60 disabled:active:scale-100"
          >
            {cargando ? 'Un momento...' : isRegister ? 'Registrarme' : 'Entrar'}
          </button>
        </form>

        <div className="text-center border-t border-zinc-800 pt-3">
          {isRegister ? (
            <p className="text-xs text-zinc-400">
              ¿Ya tienes cuenta?{' '}
              <button
                type="button"
                onClick={() => setIsRegister(false)}
                className="font-bold text-emerald-400 hover:underline"
              >
                Inicia sesión aquí
              </button>
            </p>
          ) : (
            <p className="text-xs text-zinc-400">
              ¿No tienes cuenta?{' '}
              <button
                type="button"
                onClick={() => setIsRegister(true)}
                className="font-bold text-emerald-400 hover:underline"
              >
                Regístrate aquí
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
