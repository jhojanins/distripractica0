'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '@turnofit/shared';
import { Header } from '../components/Header';
import { BottomNav, TabType } from '../components/BottomNav';
import { EstadoMaquinasView } from '../components/EstadoMaquinasView';
import { ReservaFormView } from '../components/ReservaFormView';
import { ListaEsperaView } from '../components/ListaEsperaView';
import { AuthModal } from '../components/AuthModal';
import { QRScannerModal } from '../components/QRScannerModal';
import { fetchMaquinas, fetchMiCola } from '../lib/data';
import { Maquina, TurnoCola } from '../types';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('estado');
  const [maquinas, setMaquinas] = useState<Maquina[]>([]);
  const [maquinaSeleccionada, setMaquinaSeleccionada] = useState<Maquina | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isScannerGlobalOpen, setIsScannerGlobalOpen] = useState<boolean>(false);

  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const [usuarioNombreCruda, setUsuarioNombreCruda] = useState<string | null>(null);
  const [misColaCruda, setMisColaCruda] = useState<TurnoCola[]>([]);

  // Si no hay sesión, ignoramos el nombre que haya quedado de una sesión
  // anterior en vez de limpiarlo con un setState dentro del efecto de abajo.
  const usuarioNombre = usuarioId ? usuarioNombreCruda : null;

  // --- Sesión: se sincroniza sola con lo que haga AuthModal (login/registro/logout) ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUsuarioId(session?.user.id ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUsuarioId(session?.user.id ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // --- Nombre real del usuario logueado (tabla usuarios) ---
  useEffect(() => {
    if (!usuarioId) return;
    supabase
      .from('usuarios')
      .select('nombre')
      .eq('id', usuarioId)
      .single()
      .then(({ data }) => setUsuarioNombreCruda(data?.nombre ?? null));
  }, [usuarioId]);

  // --- Máquinas en vivo: se recargan solas cuando cambia el estado en pantallas_estado ---
  const recargarMaquinas = useCallback(() => {
    fetchMaquinas()
      .then(setMaquinas)
      .catch((err) => console.error('Error cargando máquinas:', err.message));
  }, []);

  useEffect(() => {
    recargarMaquinas();

    const channel = supabase
      .channel('usuarios-pantallas-estado')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pantallas_estado' },
        recargarMaquinas
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [recargarMaquinas]);

  // --- Mi cola: solo mientras haya sesión, se recarga sola cuando cambia mi cola_espera ---
  const recargarMiCola = useCallback(() => {
    if (!usuarioId) return;
    fetchMiCola(usuarioId)
      .then(setMisColaCruda)
      .catch((err) => console.error('Error cargando cola:', err.message));
  }, [usuarioId]);

  useEffect(() => {
    if (!usuarioId) return;

    recargarMiCola();

    const channel = supabase
      .channel('usuarios-mi-cola')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cola_espera', filter: `usuario_id=eq.${usuarioId}` },
        recargarMiCola
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [usuarioId, recargarMiCola]);

  // La cola cruda no trae un estimado de minutos: se calcula acá contra el
  // estado en vivo de cada máquina (que sí sabemos gracias a pantallas_estado).
  // Si no hay sesión, misColaCruda puede haber quedado con datos viejos de un
  // logout reciente: se ignora en vez de limpiarla con un setState en el efecto.
  const misCola: TurnoCola[] = !usuarioId
    ? []
    : misColaCruda.map((turno) => {
        const maquina = maquinas.find((m) => m.id === turno.maquina_id);
        const base = maquina?.tiempo_restante_min ?? 8;
        const estimado = base + Math.max(0, turno.posicion - 1) * (maquina?.tiempo_max_uso_minutos ?? 10);
        return { ...turno, estimado_minutos: estimado };
      });

  const requireLogin = () => setIsAuthOpen(true);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // Al presionar el botón central verde de la barra inferior (QR grandes)
  const handleTabChange = (tab: TabType) => {
    if (tab === 'reserva') {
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
      const libre = maquinas.find((m) => m.estado === 'libre') || maquinas[0] || null;
      setMaquinaSeleccionada(libre);
    }
    setActiveTab('reserva');
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-zinc-950 text-zinc-100 shadow-2xl relative select-none">
      {/* Header superior */}
      <Header
        onOpenLogin={() => setIsAuthOpen(true)}
        usuarioNombre={usuarioNombre}
        onLogout={handleLogout}
      />

      {/* Visor modal de la cámara QR Global */}
      <QRScannerModal
        isOpen={isScannerGlobalOpen}
        onClose={() => setIsScannerGlobalOpen(false)}
        onScanSuccess={handleScanSuccess}
        qrCodesDePrueba={maquinas.slice(0, 4).map((m) => m.qr_code)}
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
            usuarioId={usuarioId}
            usuarioNombre={usuarioNombre}
            onRequireLogin={requireLogin}
            onVolverAEscanear={() => setIsScannerGlobalOpen(true)}
          />
        )}

        {activeTab === 'espera' && (
          <ListaEsperaView
            maquinas={maquinas}
            misCola={misCola}
            usuarioId={usuarioId}
            onRequireLogin={requireLogin}
          />
        )}
      </main>

      {/* Barra de navegación inferior */}
      <BottomNav activeTab={activeTab} setActiveTab={handleTabChange} />

      {/* Modal secundario de Login/Registro */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
}
