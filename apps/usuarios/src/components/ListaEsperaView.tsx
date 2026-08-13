import React, { useState } from 'react';
import { Maquina, TurnoCola } from '../types';

interface ListaEsperaViewProps {
  maquinas: Maquina[];
}

export const ListaEsperaView: React.FC<ListaEsperaViewProps> = ({ maquinas }) => {
  // 1. Agrupar máquinas por tipo
  const tiposMap: Record<string, Maquina[]> = {};
  maquinas.forEach((m) => {
    if (!tiposMap[m.tipo]) tiposMap[m.tipo] = [];
    tiposMap[m.tipo].push(m);
  });

  // 2. Calcular qué tipos de máquinas están 100% Ocupados / No disponibles para priorizarlas
  const tiposOrdenados = Object.entries(tiposMap).sort(([_tipoA, listA], [_tipoB, listB]) => {
    const ocupadasA = listA.filter((m) => m.estado !== 'libre').length;
    const ocupadasB = listB.filter((m) => m.estado !== 'libre').length;
    const pctA = ocupadasA / listA.length;
    const pctB = ocupadasB / listB.length;

    // Priorizar los tipos con mayor % de ocupación (e.g. 100% ocupados arriba)
    return pctB - pctA;
  });

  // Estado local para simulaciones de unirse a cola
  const [colasActivas, setColasActivas] = useState<TurnoCola[]>([
    {
      id: 'cola-1',
      usuario_nombre: 'Tú (Juan P.)',
      maquina_id: 'maq-1',
      maquina_nombre: 'Cinta de correr 1',
      posicion: 2,
      estimado_minutos: 6,
    },
  ]);

  const [maquinaSeleccionadaModal, setMaquinaSeleccionadaModal] = useState<Maquina | null>(null);
  const [nombreCola, setNombreCola] = useState<string>('Juan Pérez');

  const handleUnirseCola = (maquina: Maquina) => {
    const posicionNueva = (maquina.cola_espera_count || 0) + 1;
    const estimado = (maquina.tiempo_restante_min || 8) + (posicionNueva - 1) * 10;

    const nuevaEntrada: TurnoCola = {
      id: 'cola-' + Date.now(),
      usuario_nombre: nombreCola,
      maquina_id: maquina.id,
      maquina_nombre: maquina.nombre,
      posicion: posicionNueva,
      estimado_minutos: estimado,
    };

    setColasActivas([...colasActivas, nuevaEntrada]);
    setMaquinaSeleccionadaModal(null);
  };

  return (
    <div className="space-y-4 pb-24 pt-2">
      {/* Cabecera */}
      <div>
        <h2 className="text-xl font-extrabold text-zinc-100">Lista de Espera y Disponibilidad</h2>
        <p className="text-xs text-zinc-400">
          Priorizando áreas con 100% de máquinas ocupadas
        </p>
      </div>

      {/* Mis Turnos en Cola Activos */}
      {colasActivas.length > 0 && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
              Tus Turnos en Cola
            </span>
            <span className="text-[11px] text-emerald-300 font-medium">{colasActivas.length} activo(s)</span>
          </div>

          <div className="space-y-2">
            {colasActivas.map((turno) => (
              <div
                key={turno.id}
                className="flex items-center justify-between rounded-xl bg-zinc-950/80 p-3 border border-emerald-500/30"
              >
                <div>
                  <h4 className="text-sm font-bold text-zinc-100">{turno.maquina_nombre}</h4>
                  <p className="text-xs text-zinc-400">
                    Posición en cola: <span className="text-emerald-400 font-bold">#{turno.posicion}</span>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-amber-400">~{turno.estimado_minutos} min</span>
                  <p className="text-[10px] text-zinc-500">Espera estimada</p>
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
                            Libre en ~{m.tiempo_restante_min || 8} min (Cola: {m.cola_espera_count || 0})
                          </span>
                        )}
                      </div>

                      {isLibre ? (
                        <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-400 border border-emerald-500/30">
                          Sin cola
                        </span>
                      ) : (
                        <button
                          onClick={() => setMaquinaSeleccionadaModal(m)}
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
            <h3 className="text-lg font-bold text-zinc-100">
              Unirse a Cola: {maquinaSeleccionadaModal.nombre}
            </h3>

            <div className="space-y-2 text-xs text-zinc-300">
              <p>
                Actualmente ocupada por:{' '}
                <strong className="text-amber-400">{maquinaSeleccionadaModal.usuario_actual}</strong>
              </p>
              <p>
                Tiempo restante estimado:{' '}
                <strong className="text-amber-400">{maquinaSeleccionadaModal.tiempo_restante_min} min</strong>
              </p>
              <p>
                Tu posición será: <strong>#{(maquinaSeleccionadaModal.cola_espera_count || 0) + 1}</strong>
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-400">Tu nombre</label>
              <input
                type="text"
                value={nombreCola}
                onChange={(e) => setNombreCola(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setMaquinaSeleccionadaModal(null)}
                className="w-1/2 rounded-xl border border-zinc-700 bg-zinc-800 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleUnirseCola(maquinaSeleccionadaModal)}
                className="w-1/2 rounded-xl bg-amber-500 py-2 text-xs font-extrabold text-zinc-950 hover:bg-amber-400"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
