import React, { useState } from 'react';
import { Maquina } from '../types';
import { QRScannerModal } from './QRScannerModal';
import { crearReserva } from '../lib/data';

interface ReservaFormViewProps {
  maquinaSeleccionada?: Maquina | null;
  todasLasMaquinas: Maquina[];
  usuarioId: string | null;
  usuarioNombre: string | null;
  onRequireLogin: () => void;
  onVolverAEscanear: () => void;
  onQrLeido?: (codigoQr: string) => void;
}

export const ReservaFormView: React.FC<ReservaFormViewProps> = ({
  maquinaSeleccionada,
  todasLasMaquinas,
  usuarioId,
  usuarioNombre,
  onRequireLogin,
  onVolverAEscanear,
  onQrLeido,
}) => {
  const maquinaPorDefecto =
    maquinaSeleccionada ||
    todasLasMaquinas.find((m) => m.estado === 'libre') ||
    todasLasMaquinas[0];

  const [maquinaId, setMaquinaId] = useState<string>(maquinaPorDefecto?.id ?? '');
  const [duracionMin, setDuracionMin] = useState<number>(10);
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [exito, setExito] = useState<boolean>(false);
  const [enviando, setEnviando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const maquinaActual = todasLasMaquinas.find((m) => m.id === maquinaId) || maquinaPorDefecto;

  const opcionesDuracion = Array.from(
    new Set([5, 10, 15].filter((m) => m <= maquinaActual.tiempo_max_uso_minutos))
  );
  if (opcionesDuracion.length === 0) opcionesDuracion.push(maquinaActual.tiempo_max_uso_minutos);
  // Si cambiamos de máquina y la duración elegida ya no entra en su tope, se
  // recalcula al vuelo (sin guardar estado inválido) en vez de reservarlo por más tiempo del permitido.
  const duracionSeleccionada = opcionesDuracion.includes(duracionMin)
    ? duracionMin
    : opcionesDuracion[opcionesDuracion.length - 1];

  const handleScanSuccess = (decodedQrCode: string) => {
    const maquinaEncontrada = todasLasMaquinas.find(
      (m) => m.qr_code.toUpperCase() === decodedQrCode.trim().toUpperCase()
    );

    if (maquinaEncontrada) {
      setMaquinaId(maquinaEncontrada.id);
      if (onQrLeido) onQrLeido(decodedQrCode);
    } else {
      alert(`Código QR leído: "${decodedQrCode}". No coincide con ninguna máquina registrada.`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!usuarioId) {
      onRequireLogin();
      return;
    }

    setError(null);
    setEnviando(true);

    const { error: insertError } = await crearReserva({
      usuarioId,
      maquinaId: maquinaActual.id,
      duracionMinutos: duracionSeleccionada,
    });

    setEnviando(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setExito(true);
  };

  if (!maquinaActual) {
    return (
      <div className="pt-8 text-center text-sm text-zinc-400">
        No hay máquinas cargadas todavía.
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24 pt-2">
      {/* Modal con la cámara del celular activada */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />

      {/* Cabecera y botón de re-escanear con cámara */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-zinc-100">Reservar Máquina</h2>
          <p className="text-xs text-zinc-400">Lectura por Cámara QR</p>
        </div>

        <button
          onClick={() => {
            setIsScannerOpen(true);
            onVolverAEscanear();
          }}
          className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400 transition-all hover:bg-emerald-500/20 active:scale-95 shadow-md shadow-emerald-500/10"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
            />
          </svg>
          Abrir Cámara QR
        </button>
      </div>

      {!exito ? (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          {/* Datos de la máquina detectada por QR */}
          <div className="rounded-xl bg-zinc-950/80 p-3.5 border border-emerald-500/30 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                Máquina Escaneada por Cámara
              </span>
              <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                {maquinaActual.qr_code}
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div>
                <h3 className="text-lg font-extrabold text-zinc-100">{maquinaActual.nombre}</h3>
                <p className="text-xs text-zinc-400">Tipo: <span className="capitalize font-medium text-zinc-300">{maquinaActual.tipo}</span></p>
              </div>
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-xs font-bold text-emerald-400">
                {maquinaActual.estado.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Quién reserva */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Reservando como</label>
            {usuarioNombre ? (
              <div className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100">
                {usuarioNombre}
              </div>
            ) : (
              <button
                type="button"
                onClick={onRequireLogin}
                className="w-full rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-sm font-semibold text-emerald-400 hover:bg-emerald-500/20"
              >
                Iniciá sesión para reservar
              </button>
            )}
          </div>

          {/* Selección de Tiempo */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-300 flex justify-between">
              <span>Tiempo de reserva del turno</span>
              <span className="text-emerald-400 font-bold">{duracionSeleccionada} minutos</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {opcionesDuracion.map((minutos) => (
                <button
                  type="button"
                  key={minutos}
                  onClick={() => setDuracionMin(minutos)}
                  className={`rounded-xl py-2 text-xs font-bold transition-all ${
                    duracionSeleccionada === minutos
                      ? 'bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20'
                      : 'border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {minutos} Minutos
                </button>
              ))}
            </div>
            <p className="text-[11px] text-zinc-500">
              Máximo permitido en esta máquina: {maquinaActual.tiempo_max_uso_minutos} min.
            </p>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={enviando || maquinaActual.estado !== 'libre'}
            className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 py-3 text-sm font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/25 transition-transform active:scale-[0.98] hover:brightness-110 disabled:opacity-50 disabled:active:scale-100"
          >
            {enviando
              ? 'Reservando...'
              : maquinaActual.estado !== 'libre'
              ? 'Esta máquina ya está ocupada'
              : `Confirmar Reserva (${duracionSeleccionada} min)`}
          </button>
        </form>
      ) : (
        /* Pantalla de Éxito */
        <div className="relative overflow-hidden rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center space-y-3">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-12 flex justify-center"
          >
            <div className="h-40 w-56 rounded-full bg-emerald-500/20 blur-3xl" />
          </div>
          <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/30">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="relative text-xl font-extrabold text-emerald-400">¡Reserva Registrada!</h3>
          <p className="text-xs text-zinc-300">
            Has reservado <strong className="text-emerald-300">{maquinaActual.nombre}</strong> por{' '}
            <strong className="text-emerald-300">{duracionSeleccionada} min</strong>.
          </p>
          <button
            onClick={() => setExito(false)}
            className="mt-2 rounded-xl bg-zinc-900 border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
          >
            Escanear otra máquina
          </button>
        </div>
      )}
    </div>
  );
};
