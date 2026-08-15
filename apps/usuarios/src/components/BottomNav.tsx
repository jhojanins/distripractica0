import React from 'react';

export type TabType = 'estado' | 'reserva' | 'espera';

interface BottomNavProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-800/80 bg-zinc-950/95 px-4 py-2 backdrop-blur-lg pb-safe">
      <div className="mx-auto flex max-w-xl items-center justify-around">
        {/* Izquierda: Ver estado de las máquinas */}
        <button
          onClick={() => setActiveTab('estado')}
          className={`flex flex-col items-center gap-1 transition-all ${
            activeTab === 'estado'
              ? 'text-emerald-400 font-semibold scale-105'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <svg className="h-6 w-6 sm:h-7 sm:w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <span className="text-[11px] sm:text-xs">Estado</span>
        </button>

        {/* Centro: Escanear QR (Botón Principal Círculo Más Grande) */}
        <button
          onClick={() => setActiveTab('reserva')}
          className="relative -top-5 flex flex-col items-center group focus:outline-none"
        >
          <div
            className={`flex h-16 w-16 sm:h-18 sm:w-18 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-500 to-emerald-400 text-zinc-950 shadow-xl shadow-emerald-500/30 transition-all transform group-active:scale-95 hover:scale-105 border-4 border-zinc-950 ${
              activeTab === 'reserva' ? 'ring-4 ring-emerald-500/40 ring-offset-2 ring-offset-zinc-950' : ''
            }`}
          >
            <svg className="h-8 w-8 sm:h-9 sm:w-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.2"
                d="M12 4v1m6 11h2m-6 0h-2v4m0-6v-4m6 6v10m-6-10a2 2 0 00-2-2h-4a2 2 0 00-2 2v4a2 2 0 002 2h4a2 2 0 002-2v-4zm0-10a2 2 0 00-2-2h-4a2 2 0 00-2 2v4a2 2 0 002 2h4a2 2 0 002-2V4zm10 0a2 2 0 00-2-2h-4a2 2 0 00-2 2v4a2 2 0 002 2h4a2 2 0 002-2V4z"
              />
            </svg>
          </div>
          <span
            className={`mt-0.5 text-[11px] sm:text-xs font-medium transition-colors ${
              activeTab === 'reserva' ? 'text-emerald-400 font-semibold' : 'text-zinc-400'
            }`}
          >
            Escanear / Reservar
          </span>
        </button>

        {/* Derecha: Lista de Espera */}
        <button
          onClick={() => setActiveTab('espera')}
          className={`flex flex-col items-center gap-1 transition-all ${
            activeTab === 'espera'
              ? 'text-emerald-400 font-semibold scale-105'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <svg className="h-6 w-6 sm:h-7 sm:w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span className="text-[11px] sm:text-xs">Lista de Espera</span>
        </button>
      </div>
    </nav>
  );
};
