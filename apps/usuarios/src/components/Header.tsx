import React, { useState } from 'react';

interface HeaderProps {
  onOpenLogin: () => void;
  nombreUsuario: string;
  onCambiarNombre: (nuevoNombre: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenLogin,
  nombreUsuario,
  onCambiarNombre,
}) => {
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [tempNombre, setTempNombre] = useState<string>(nombreUsuario);

  const handleSaveNombre = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempNombre.trim()) {
      onCambiarNombre(tempNombre.trim());
      setIsEditingName(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-zinc-800/80 bg-zinc-950/80 px-4 py-3 sm:px-8 sm:py-4 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/20 text-lg">
          TF
        </div>
        <div>
          <h1 className="text-base sm:text-lg font-bold leading-none text-zinc-100">TurnoFit</h1>
          <span className="text-[11px] sm:text-xs font-medium text-emerald-400">Gym App · TPS</span>
        </div>
      </div>

      {/* Selector / Cambio de Nombre Predeterminado */}
      <div className="flex items-center gap-2">
        {!isEditingName ? (
          <button
            onClick={() => {
              setTempNombre(nombreUsuario);
              setIsEditingName(true);
            }}
            title="Toca para cambiar tu nombre de usuario predeterminado"
            className="flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-3 py-1.5 text-xs text-zinc-300 transition-all hover:border-emerald-500/50 hover:bg-zinc-800 hover:text-emerald-400"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="max-w-[100px] sm:max-w-[150px] truncate font-medium">
              {nombreUsuario}
            </span>
            <svg className="h-3.5 w-3.5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        ) : (
          <form onSubmit={handleSaveNombre} className="flex items-center gap-1">
            <input
              type="text"
              autoFocus
              value={tempNombre}
              onChange={(e) => setTempNombre(e.target.value)}
              className="w-28 sm:w-36 rounded-lg border border-emerald-500 bg-zinc-900 px-2 py-1 text-xs text-zinc-100 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-2 py-1 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
            >
              ✓
            </button>
          </form>
        )}

        {/* Botón de perfil / login */}
        <button
          onClick={onOpenLogin}
          title="Mi Cuenta / Iniciar Sesión"
          className="group relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300 transition-all hover:border-emerald-500/50 hover:bg-zinc-800 hover:text-emerald-400 active:scale-95"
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
        </button>
      </div>
    </header>
  );
};
