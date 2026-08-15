import React, { useState } from 'react';
import { Maquina, Reserva } from '../types';
import { QRScannerModal } from './QRScannerModal';

interface ReservaFormViewProps {
  maquinaSeleccionada?: Maquina | null;
  todasLasMaquinas: Maquina[];
  onConfirmarReserva: (reserva: Reserva) => void;
  onVolverAEscanear: () => void;
  onQrLeido?: (codigoQr: string) => void;
  nombreUsuarioDefault: string;
}

export const ReservaFormView: React.FC<ReservaFormViewProps> = ({
  maquinaSeleccionada,
  todasLasMaquinas,
  onConfirmarReserva,
  onVolverAEscanear,
  onQrLeido,
  nombreUsuarioDefault,
}) => {
  const maquinaPorDefecto =
    maquinaSeleccionada ||
    todasLasMaquinas.find((m) => m.estado === 'libre') ||
    todasLasMaquinas[0];

  const [maquinaId, setMaquinaId] = useState<string>(maquinaPorDefecto.id);
  const [nombreUsuario, setNombreUsuario] = useState<string>(nombreUsuarioDefault);
  const [duracionMin, setDuracionMin] = useState<number>(10);
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [exito, setExito] = useState<boolean>(false);

  const maquinaActual = todasLasMaquinas.find((m) => m.id === maquinaId) || maquinaPorDefecto;

  const handleScanSuccess = (decodedQrCode: string) => {
    const maquinaEncontrada = todasLasMaquinas.find(
      (m) => m.qr_code.toUpperCase() === decodedQrCode.trim().toUpperCase()
    );

    if (maquinaEncontrada) {
      setMaquinaId(maquinaEncontrada.id);
      if (onQrLeido) onQrLeido(decodedQrCode);
    } else {
      alert(`Código QR leído: "${decodedQrCode}". (Sin coincidencia exacta, asignando máquina seleccionada).`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreUsuario.trim()) return;

    const ahora = new Date();
    const fin = new Date(ahora.getTime() + duracionMin * 60000);

    const nuevaReserva: Reserva = {
      id: 'res-' + Date.now(),
      usuario_nombre: nombreUsuario,
      maquina_id: maquinaActual.id,
      maquina_nombre: maquinaActual.nombre,
      duracion_minutos: duracionMin,
      hora_inicio: ahora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      hora_fin: fin.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      estado: 'activa',
    };

    onConfirmarReserva(nuevaReserva);
    setExito(true);
  };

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
          <h2 className="text-xl font-extrabold text-zinc-100">Reservar Máquina</h2>
          <p className="text-xs text-zinc-400">Lectura por Cámara QR</p>
        </div>

        {/* Botón para abrir la cámara */}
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

          {/* Nombre del Usuario */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300 flex justify-between">
              <span>Tu Nombre de Usuario</span>
              <span className="text-[11px] text-emerald-400">Guardado en tu perfil</span>
            </label>
            <input
              type="text"
              required
              value={nombreUsuario}
              onChange={(e) => setNombreUsuario(e.target.value)}
              placeholder="Ej. Carlos Mendoza"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Selección de Tiempo (5 a 15 min) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-300 flex justify-between">
              <span>Tiempo de reserva del turno</span>
              <span className="text-emerald-400 font-bold">{duracionMin} minutos</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[5, 10, 15].map((minutos) => (
                <button
                  type="button"
                  key={minutos}
                  onClick={() => setDuracionMin(minutos)}
                  className={`rounded-xl py-2 text-xs font-bold transition-all ${
                    duracionMin === minutos
                      ? 'bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20'
                      : 'border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {minutos} Minutos
                </button>
              ))}
            </div>
          </div>

          {/* Botón Confirmar Reserva */}
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 py-3 text-sm font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/25 transition-transform active:scale-[0.98] hover:brightness-110"
          >
            Confirmar Reserva ({duracionMin} min)
          </button>
        </form>
      ) : (
        /* Pantalla de Éxito */
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-zinc-950">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-xl font-extrabold text-emerald-400">¡Reserva Registrada!</h3>
          <p className="text-xs text-zinc-300">
            Has reservado <strong className="text-emerald-300">{maquinaActual.nombre}</strong> por{' '}
            <strong className="text-emerald-300">{duracionMin} min</strong> a nombre de{' '}
            <strong>{nombreUsuario}</strong>.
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
