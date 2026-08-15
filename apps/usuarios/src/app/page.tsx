'use client';

import React, { useState } from 'react';
import { Header } from '../components/Header';
import { BottomNav, TabType } from '../components/BottomNav';
import { EstadoMaquinasView } from '../components/EstadoMaquinasView';
import { ReservaFormView } from '../components/ReservaFormView';
import { ListaEsperaView } from '../components/ListaEsperaView';
import { AuthModal } from '../components/AuthModal';
import { QRScannerModal } from '../components/QRScannerModal';
import { INITIAL_MAQUINAS } from '../data/mockData';
import { Maquina, Reserva } from '../types';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('estado');
  const [maquinas, setMaquinas] = useState<Maquina[]>(INITIAL_MAQUINAS);
  const [maquinaSeleccionada, setMaquinaSeleccionada] = useState<Maquina | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isScannerGlobalOpen, setIsScannerGlobalOpen] = useState<boolean>(false);
  const [reservasConfirmadas, setReservasConfirmadas] = useState<Reserva[]>([]);

  // Al presionar el botón central verde de la barra inferior (QR grandes)
  const handleTabChange = (tab: TabType) => {
    if (tab === 'reserva') {
      // Abre directamente la cámara del celular para escanear
      setIsScannerGlobalOpen(true);
    } else {
      setActiveTab(tab);
    }
  };

  const handleSeleccionarMaquina = (maquina: Maquina) => {
    setMaquinaSeleccionada(maquina);
    if (maquina.estado === 'libre') {
      setActiveTab('reserva');
    } else {
      setActiveTab('espera');
    }
  };

  // Cuando la cámara lee un código QR exitosamente
  const handleScanSuccess = (decodedQrCode: string) => {
    const maquinaEncontrada = maquinas.find(
      (m) => m.qr_code.toUpperCase() === decodedQrCode.trim().toUpperCase()
    );

    if (maquinaEncontrada) {
      setMaquinaSeleccionada(maquinaEncontrada);
    } else {
      // Si el QR leído no coincide exacto, asigna la primera libre y avisa
      const libre = maquinas.find((m) => m.estado === 'libre') || maquinas[0];
      setMaquinaSeleccionada(libre);
    }
    setActiveTab('reserva');
  };

  const handleConfirmarReserva = (nuevaReserva: Reserva) => {
    setReservasConfirmadas([nuevaReserva, ...reservasConfirmadas]);

    setMaquinas((prev) =>
      prev.map((m) =>
        m.id === nuevaReserva.maquina_id
          ? {
              ...m,
              estado: 'ocupada',
              usuario_actual: nuevaReserva.usuario_nombre,
              tiempo_restante_min: nuevaReserva.duracion_minutos,
            }
          : m
      )
    );
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-zinc-950 text-zinc-100 shadow-2xl relative select-none">
      {/* Header superior */}
      <Header onOpenLogin={() => setIsAuthOpen(true)} />

      {/* Visor modal de la cámara QR Global */}
      <QRScannerModal
        isOpen={isScannerGlobalOpen}
        onClose={() => setIsScannerGlobalOpen(false)}
        onScanSuccess={handleScanSuccess}
      />

      {/* Contenido de la vista activa */}
      <main className="flex-1 px-4">
        {activeTab === 'estado' && (
          <EstadoMaquinasView
            maquinas={maquinas}
            onSeleccionarMaquina={handleSeleccionarMaquina}
          />
        )}

        {activeTab === 'reserva' && (
          <ReservaFormView
            maquinaSeleccionada={maquinaSeleccionada}
            todasLasMaquinas={maquinas}
            onConfirmarReserva={handleConfirmarReserva}
            onVolverAEscanear={() => {
              setIsScannerGlobalOpen(true);
            }}
          />
        )}

        {activeTab === 'espera' && <ListaEsperaView maquinas={maquinas} />}
      </main>

      {/* Barra de navegación inferior */}
      <BottomNav activeTab={activeTab} setActiveTab={handleTabChange} />

      {/* Modal secundario de Login/Registro */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
}
