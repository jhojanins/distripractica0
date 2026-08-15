import React from 'react';

interface HeaderProps {
  onOpenLogin: () => void;
  usuarioNombre?: string | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenLogin, usuarioNombre, onLogout }) => {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-800/80 bg-zinc-950/80 px-4 py-3 backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/20">
          TF
        </div>
        <div>
          <h1 className="text-base font-bold leading-none text-zinc-100">TurnoFit</h1>
          <span className="text-[11px] font-medium text-emerald-400">Gym App · TPS</span>
        </div>
      </div>

      {usuarioNombre ? (
        <button
          onClick={onLogout}
          title="Cerrar sesión"
          className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 py-1.5 pl-1.5 pr-3 text-xs font-semibold text-zinc-200 transition-all hover:border-rose-500/50 hover:text-rose-400 active:scale-95"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] font-extrabold text-emerald-400">
            {usuarioNombre.trim().charAt(0).toUpperCase() || '?'}
          </span>
          {usuarioNombre.split(' ')[0]}
        </button>
      ) : (
        <button
          onClick={onOpenLogin}
          title="Mi Cuenta / Iniciar Sesión"
          className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300 transition-all hover:border-emerald-500/50 hover:bg-zinc-800 hover:text-emerald-400 active:scale-95"
        >
          <svg
            className="h-5 w-5 transition-transform group-hover:scale-110"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
          </span>
        </button>
      )}
    </header>
  );
};
