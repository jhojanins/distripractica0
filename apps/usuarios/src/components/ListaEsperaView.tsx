import React, { useState } from 'react';
import { Maquina, TurnoCola } from '../types';
import { unirseACola } from '../lib/data';

interface ListaEsperaViewProps {
  maquinas: Maquina[];
  misCola: TurnoCola[];
  usuarioId: string | null;
  onRequireLogin: () => void;
}

export const ListaEsperaView: React.FC<ListaEsperaViewProps> = ({
  maquinas,
  misCola,
  usuarioId,
  onRequireLogin,
}) => {
  // 1. Agrupar máquinas por tipo
  const tiposMap: Record<string, Maquina[]> = {};
  maquinas.forEach((m) => {
    if (!tiposMap[m.tipo]) tiposMap[m.tipo] = [];
    tiposMap[m.tipo].push(m);
  });

  // 2. Calcular qué tipos de máquinas están 100% Ocupados / No disponibles para priorizarlas
  const tiposOrdenados = Object.entries(tiposMap).sort(([, listA], [, listB]) => {
    const ocupadasA = listA.filter((m) => m.estado !== 'libre').length;
    const ocupadasB = listB.filter((m) => m.estado !== 'libre').length;
    const pctA = ocupadasA / listA.length;
    const pctB = ocupadasB / listB.length;

    // Priorizar los tipos con mayor % de ocupación (e.g. 100% ocupados arriba)
    return pctB - pctA;
  });

  const [maquinaSeleccionadaModal, setMaquinaSeleccionadaModal] = useState<Maquina | null>(null);
  const [enviando, setEnviando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const abrirModalCola = (maquina: Maquina) => {
    if (!usuarioId) {
      onRequireLogin();
      return;
    }
    setError(null);
    setMaquinaSeleccionadaModal(maquina);
  };

  const handleUnirseCola = async (maquina: Maquina) => {
    if (!usuarioId) {
      onRequireLogin();
      return;
    }

    setEnviando(true);
    setError(null);

    const { error: insertError } = await unirseACola({ usuarioId, maquinaId: maquina.id });

    setEnviando(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setMaquinaSeleccionadaModal(null);
  };

  return (
    <div className="space-y-4 pb-24 pt-2">
      {/* Cabecera */}
      <div>
        <h2 className="text-2xl font-black uppercase tracking-tight text-zinc-100">Lista de Espera</h2>
        <p className="text-xs text-zinc-400">
          Priorizando áreas con 100% de máquinas ocupadas
        </p>
      </div>

      {/* Mis Turnos en Cola Activos */}
      {misCola.length > 0 && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
              Tus Turnos en Cola
            </span>
            <span className="text-[11px] text-emerald-300 font-medium">{misCola.length} activo(s)</span>
          </div>

          <div className="space-y-2">
            {misCola.map((turno) => (
              <div
                key={turno.id}
                className="flex items-center gap-3 rounded-xl bg-zinc-950/80 p-3 border border-emerald-500/30"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                    turno.estado === 'notificado'
                      ? 'bg-emerald-500 text-zinc-950'
                      : 'bg-zinc-900 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  #{turno.posicion}
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-zinc-100">{turno.maquina_nombre}</h4>
                  <p className="text-xs text-zinc-500">Posición en la cola</p>
                </div>
                <div className="text-right">
                  {turno.estado === 'notificado' ? (
                    <span className="text-xs font-extrabold text-emerald-400">¡Te toca!</span>
                  ) : (
                    <>
                      <span className="text-xs font-bold text-amber-400">~{turno.estimado_minutos} min</span>
                      <p className="text-[10px] text-zinc-500">Espera estimada</p>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Secciones por Tipo de Máquina Priorizado */}
      <div className="space-y-4">
        {tiposOrdenados.map(([tipo, list]) => {
          const total = list.length;
          const ocupadas = list.filter((m) => m.estado !== 'libre').length;
          const es100Ocupado = total > 0 && ocupadas === total;

          return (
            <div
              key={tipo}
              className={`rounded-2xl border p-4 transition-all ${
                es100Ocupado
                  ? 'border-amber-500/50 bg-amber-500/5 shadow-md shadow-amber-950/20'
                  : 'border-zinc-800 bg-zinc-900/40'
              }`}
            >
              {/* Header de Categoría */}
              <div className="flex items-center justify-between mb-3 border-b border-zinc-800/80 pb-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-zinc-100 capitalize">{tipo}</h3>
                  {es100Ocupado && (
                    <span className="rounded-full bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-extrabold text-amber-400 uppercase tracking-wide">
                      🔥 100% Ocupado (Alta Demanda)
                    </span>
                  )}
                </div>
                <span className="text-xs text-zinc-400">
                  {ocupadas}/{total} ocupadas
                </span>
              </div>

              {/* Lista de Máquinas de este tipo */}
              <div className="space-y-2">
                {list.map((m) => {
                  const isLibre = m.estado === 'libre';
                  const yaEnCola = misCola.some((t) => t.maquina_id === m.id);

                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-xl bg-zinc-950/70 p-3 border border-zinc-800/80 text-xs"
                    >
                      <div>
                        <h4 className="font-bold text-zinc-200">{m.nombre}</h4>
                        {isLibre ? (
                          <span className="text-[11px] text-emerald-400 font-semibold">
                            ¡Disponible ahora!
                          </span>
                        ) : (
                          <span className="text-[11px] text-amber-400">
                            Libre en ~{m.tiempo_restante_min ?? '?'} min (Cola: {m.cola_espera_count || 0})
                          </span>
                        )}
                      </div>

                      {isLibre ? (
                        <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-400 border border-emerald-500/30">
                          Sin cola
                        </span>
                      ) : yaEnCola ? (
                        <span className="rounded-lg bg-zinc-800 px-2.5 py-1 font-semibold text-zinc-400 border border-zinc-700">
                          Ya estás anotado
                        </span>
                      ) : (
                        <button
                          onClick={() => abrirModalCola(m)}
                          className="rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-zinc-950 transition-transform active:scale-95 hover:bg-amber-400"
                        >
                          Unirme a Cola
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Unirse a Lista de Espera */}
      {maquinaSeleccionadaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-zinc-100">
                Unirse a cola: {maquinaSeleccionadaModal.nombre}
              </h3>
            </div>

            <div className="space-y-2 text-xs text-zinc-300">
              <p>
                Actualmente ocupada por:{' '}
                <strong className="text-amber-400">{maquinaSeleccionadaModal.usuario_actual || 'otra persona'}</strong>
              </p>
              <p>
                Tiempo restante estimado:{' '}
                <strong className="text-amber-400">{maquinaSeleccionadaModal.tiempo_restante_min ?? '?'} min</strong>
              </p>
              <p>
                Tu posición será: <strong>#{(maquinaSeleccionadaModal.cola_espera_count || 0) + 1}</strong>
              </p>
            </div>

            {error && (
              <p className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setMaquinaSeleccionadaModal(null)}
                className="w-1/2 rounded-xl border border-zinc-700 bg-zinc-800 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleUnirseCola(maquinaSeleccionadaModal)}
                disabled={enviando}
                className="w-1/2 rounded-xl bg-amber-500 py-2 text-xs font-extrabold text-zinc-950 hover:bg-amber-400 disabled:opacity-60"
              >
                {enviando ? 'Anotando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
