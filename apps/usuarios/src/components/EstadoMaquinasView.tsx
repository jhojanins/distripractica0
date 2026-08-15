import React, { useState } from 'react';
import { Maquina } from '../types';

interface EstadoMaquinasViewProps {
  maquinas: Maquina[];
  onSeleccionarMaquina: (maquina: Maquina) => void;
  nombreUsuarioActual: string;
}

export const EstadoMaquinasView: React.FC<EstadoMaquinasViewProps> = ({
  maquinas,
  onSeleccionarMaquina,
  nombreUsuarioActual,
}) => {
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');

  const tipos = ['todos', ...Array.from(new Set(maquinas.map((m) => m.tipo)))];

  const maquinasFiltradas = maquinas.filter((m) => {
    if (filtroTipo === 'todos') return true;
    return m.tipo === filtroTipo;
  });

  return (
    <div className="space-y-4 pb-24 pt-2">
      {/* Cabecera de la sección */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-zinc-100">Estado de Máquinas</h2>
          <p className="text-xs text-zinc-400">Vista en tiempo real del gimnasio</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          En vivo
        </span>
      </div>

      {/* Filtros rápidos */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {tipos.map((tipo) => (
          <button
            key={tipo}
            onClick={() => setFiltroTipo(tipo)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-all whitespace-nowrap ${
              filtroTipo === tipo
                ? 'bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20'
                : 'border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
            }`}
          >
            {tipo}
          </button>
        ))}
      </div>

      {/* Lista de tarjetas de máquinas */}
      <div className="grid gap-3 sm:grid-cols-2">
        {maquinasFiltradas.map((maquina) => {
          const isLibre = maquina.estado === 'libre';
          const isOcupada = maquina.estado === 'ocupada';
          const isMantenimiento = maquina.estado === 'fuera_de_servicio';
          
          // Verificar si esta máquina fue reservada por el usuario actual
          const esMiReserva =
            isOcupada &&
            maquina.usuario_actual &&
            maquina.usuario_actual.toLowerCase() === nombreUsuarioActual.toLowerCase();

          return (
            <div
              key={maquina.id}
              className={`relative overflow-hidden rounded-2xl border p-4 transition-all ${
                esMiReserva
                  ? 'border-emerald-400 bg-emerald-950/20 ring-2 ring-emerald-500/30 shadow-lg shadow-emerald-500/10'
                  : isLibre
                  ? 'border-emerald-500/40 bg-zinc-900/70 hover:border-emerald-500/80 shadow-lg shadow-emerald-950/20'
                  : isOcupada
                  ? 'border-amber-500/30 bg-zinc-900/50'
                  : 'border-zinc-800 bg-zinc-900/20 opacity-70'
              }`}
            >
              {/* Badge indicativo de "Tú la tienes reservada" */}
              {esMiReserva && (
                <div className="mb-2 inline-flex items-center gap-1 rounded-md bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-zinc-950 uppercase tracking-wide">
                  ⭐ Reservada por ti
                </div>
              )}

              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    {maquina.tipo}
                  </span>
                  <h3 className="text-base font-bold text-zinc-100">{maquina.nombre}</h3>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    ID: {maquina.qr_code}
                  </span>
                </div>

                {/* Badge de estado */}
                {isLibre && (
                  <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-xs font-semibold text-emerald-400 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                    Libre
                  </span>
                )}
                {isOcupada && (
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold flex items-center gap-1 ${
                      esMiReserva
                        ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                        : 'bg-amber-500/10 border border-amber-500/30 text-amber-400'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full animate-ping ${
                        esMiReserva ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    ></span>
                    {esMiReserva ? 'En tu turno' : 'Ocupada'}
                  </span>
                )}
                {isMantenimiento && (
                  <span className="rounded-full bg-rose-500/10 border border-rose-500/30 px-2.5 py-1 text-xs font-semibold text-rose-400">
                    Mantenimiento
                  </span>
                )}
              </div>

              {/* Detalle adicional según estado */}
              <div className="mt-3 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs">
                {isLibre ? (
                  <span className="text-zinc-400">
                    Máx. <strong className="text-zinc-200">{maquina.tiempo_max_uso_minutos} min</strong> por turno
                  </span>
                ) : isOcupada ? (
                  <div className="space-y-0.5">
                    <div className="text-zinc-300 font-medium">
                      Uso actual por:{' '}
                      <span className={esMiReserva ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                        {esMiReserva ? 'Tí (' + maquina.usuario_actual + ')' : maquina.usuario_actual || 'Usuario'}
                      </span>
                    </div>
                    <div className="text-amber-400 font-medium">
                      Quedan ~{maquina.tiempo_restante_min || 5} min
                    </div>
                  </div>
                ) : (
                  <span className="text-rose-400/80 italic">No disponible temporalmente</span>
                )}

                {isLibre && (
                  <button
                    onClick={() => onSeleccionarMaquina(maquina)}
                    className="rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-zinc-950 transition-transform active:scale-95 hover:bg-emerald-400 shadow-md shadow-emerald-500/20"
                  >
                    Reservar ahora
                  </button>
                )}

                {isOcupada && !esMiReserva && (
                  <button
                    onClick={() => onSeleccionarMaquina(maquina)}
                    className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-400 transition-colors hover:bg-amber-500/20"
                  >
                    Añadirse a cola ({maquina.cola_espera_count || 0})
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
