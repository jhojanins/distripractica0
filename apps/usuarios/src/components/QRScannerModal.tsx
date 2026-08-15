'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
  qrCodesDePrueba?: string[];
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  qrCodesDePrueba = [],
}) => {
  const [errorCamera, setErrorCamera] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const qrRegionId = 'html5qr-code-full-region';

  useEffect(() => {
    if (!isOpen) return;

    setErrorCamera(null);
    setIsScanning(true);

    const html5QrCode = new Html5Qrcode(qrRegionId);
    scannerRef.current = html5QrCode;

    // Configuración para usar la cámara trasera del celular (facingMode: environment)
    const config = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
    };

    html5QrCode
      .start(
        { facingMode: 'environment' },
        config,
        (decodedText) => {
          // Éxito al detectar un código QR real
          if (html5QrCode.isScanning) {
            html5QrCode.stop().then(() => {
              onScanSuccess(decodedText);
              onClose();
            }).catch((err) => {
              console.error("Error al detener el escáner:", err);
              onScanSuccess(decodedText);
              onClose();
            });
          }
        },
        () => {
          // Errores de lectura cuadro a cuadro (se ignoran silenciosamente)
        }
      )
      .catch((err) => {
        console.error('Error iniciando la cámara:', err);
        setErrorCamera(
          'No se pudo acceder a la cámara. Asegúrate de dar permisos de cámara en tu navegador o usar HTTPS/Localhost.'
        );
        setIsScanning(false);
      });

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch((e) => console.error(e));
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().then(() => onClose()).catch(() => onClose());
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-zinc-950/95 p-4 backdrop-blur-md">
      {/* Header Modal */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-3 w-3 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <h3 className="text-base font-extrabold text-zinc-100">Escáner de Cámara QR</h3>
        </div>
        <button
          onClick={handleClose}
          className="rounded-full bg-zinc-800 p-2 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-100"
        >
          ✕
        </button>
      </div>

      {/* Visor de la Cámara */}
      <div className="my-auto flex flex-col items-center justify-center space-y-4">
        <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border-2 border-emerald-500/50 bg-black shadow-2xl">
          <div id={qrRegionId} className="w-full aspect-square"></div>

          {/* Guía visual encima del stream de la cámara */}
          {isScanning && !errorCamera && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-64 h-64 border-2 border-dashed border-emerald-400 rounded-2xl animate-pulse flex items-center justify-center">
                <span className="text-[11px] font-semibold text-emerald-400 bg-zinc-950/80 px-3 py-1 rounded-full border border-emerald-500/30">
                  Apunta al código QR de la máquina
                </span>
              </div>
            </div>
          )}
        </div>

        {errorCamera && (
          <div className="w-full max-w-sm rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-center text-xs text-rose-300">
            <p className="font-bold mb-1">⚠️ Error de Permiso o Cámara</p>
            <p>{errorCamera}</p>
          </div>
        )}
      </div>

      {/* Simulación alternativa si no hay un QR impreso a la mano */}
      {qrCodesDePrueba.length > 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 text-center space-y-2">
          <p className="text-xs text-zinc-400">
            ¿No tienes un QR físico impreso a la mano para probar?
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {qrCodesDePrueba.map((qrTest) => (
              <button
                key={qrTest}
                onClick={() => {
                  if (scannerRef.current && scannerRef.current.isScanning) {
                    scannerRef.current.stop().catch(() => {});
                  }
                  onScanSuccess(qrTest);
                  onClose();
                }}
                className="rounded-lg bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-zinc-950 transition-colors"
              >
                Simular lect. &quot;{qrTest}&quot;
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
