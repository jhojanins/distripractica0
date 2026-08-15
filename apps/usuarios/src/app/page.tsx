'use client';

import React, { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { BottomNav, TabType } from '../components/BottomNav';
import { EstadoMaquinasView } from '../components/EstadoMaquinasView';
import { ReservaFormView } from '../components/ReservaFormView';
import { ListaEsperaView } from '../components/ListaEsperaView';
import { AuthModal } from '../components/AuthModal';
import { QRScannerModal } from '../components/QRScannerModal';
import { INITIAL_MAQUINAS } from '../data/mockData';
import { Maquina, Reserva } from '../types';
import { supabase } from '@turnofit/shared';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('estado');
  const [maquinas, setMaquinas] = useState<Maquina[]>(INITIAL_MAQUINAS);
  const [maquinaSeleccionada, setMaquinaSeleccionada] = useState<Maquina | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isScannerGlobalOpen, setIsScannerGlobalOpen] = useState<boolean>(false);
  const [reservasConfirmadas, setReservasConfirmadas] = useState<Reserva[]>([]);
  const [isUsingSupabase, setIsUsingSupabase] = useState<boolean>(false);
  const [feedbackMensaje, setFeedbackMensaje] = useState<string | null>(null);

  // Estado para el Nombre Predeterminado del Usuario (persistido en localStorage)
  const [nombreUsuarioDefault, setNombreUsuarioDefault] = useState<string>('Juan Pérez');

  useEffect(() => {
    // Cargar nombre preferido de localStorage si existe
    const savedName = localStorage.getItem('turnofit_user_name');
    if (savedName) {
      setNombreUsuarioDefault(savedName);
    }
  }, []);

  const handleCambiarNombre = (nuevoNombre: string) => {
    setNombreUsuarioDefault(nuevoNombre);
    localStorage.setItem('turnofit_user_name', nuevoNombre);
  };

  // 1. Cargar estado público consolidado desde 'pantallas_estado' (Migración 0002) o fallback a 'maquinas'
  const fetchMaquinasFromSupabase = async () => {
    try {
      // Intentar primero desde la tabla dedicada pública 'pantallas_estado' (0002_cola_y_pantallas_fix.sql)
      const { data: dataPantallas, error: errPantallas } = await (supabase as any)
        .from('pantallas_estado')
        .select('*');

      if (!errPantallas && dataPantallas && dataPantallas.length > 0) {
        const maquinasMap: Maquina[] = dataPantallas.map((item: any) => ({
          id: item.maquina_id,
          nombre: item.maquina_nombre,
          tipo: item.maquina_tipo,
          qr_code: item.maquina_id,
          tiempo_max_uso_minutos: 10,
          estado: item.maquina_estado as 'libre' | 'ocupada' | 'fuera_de_servicio',
          usuario_actual: item.usuario_nombre || undefined,
          cola_espera_count: item.en_cola || 0,
        }));
        setMaquinas(maquinasMap);
        setIsUsingSupabase(true);
        return;
      }

      // Fallback a tabla 'maquinas' si pantallas_estado no está poblada
      const { data: dataMaq, error: errMaq } = await (supabase as any)
        .from('maquinas')
        .select('*');

      if (!errMaq && dataMaq && dataMaq.length > 0) {
        const maquinasSupabase: Maquina[] = dataMaq.map((item: any) => ({
          id: item.id,
          nombre: item.nombre,
          tipo: item.tipo,
          qr_code: item.qr_code,
          tiempo_max_uso_minutos: item.tiempo_max_uso_minutos,
          estado: item.estado as 'libre' | 'ocupada' | 'fuera_de_servicio',
          cola_espera_count: 0,
        }));
        setMaquinas(maquinasSupabase);
        setIsUsingSupabase(true);
      }
    } catch (err) {
      console.warn('Supabase no conectado aún o sin datos. Usando datos mock locales:', err);
    }
  };

  // Intentar cargar máquinas al iniciar y suscribirse en TIEMPO REAL a 'pantallas_estado' y 'maquinas'
  useEffect(() => {
    fetchMaquinasFromSupabase();

    // Suscripción Realtime a pantallas_estado (Migración 0002)
    const channel = (supabase as any)
      .channel('realtime-pantallas-estado')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pantallas_estado' },
        () => {
          fetchMaquinasFromSupabase();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'maquinas' },
        () => {
          fetchMaquinasFromSupabase();
        }
      )
      .subscribe();

    return () => {
      (supabase as any).removeChannel(channel);
    };
  }, []);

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

  const handleScanSuccess = (decodedQrCode: string) => {
    const maquinaEncontrada = maquinas.find(
      (m) => m.qr_code.toUpperCase() === decodedQrCode.trim().toUpperCase() || m.id === decodedQrCode.trim()
    );

    if (maquinaEncontrada) {
      setMaquinaSeleccionada(maquinaEncontrada);
    } else {
      const libre = maquinas.find((m) => m.estado === 'libre') || maquinas[0];
      setMaquinaSeleccionada(libre);
    }
    setActiveTab('reserva');
  };

  // Confirmar reserva con peticiones exactas a Supabase y AVISO DE FEEDBACK VISIBLE
  const handleConfirmarReserva = async (nuevaReserva: Reserva) => {
    setReservasConfirmadas((prev) => [nuevaReserva, ...prev]);

    // 1. Actualización visual en interfaz local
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

    // 2. Notificación en pantalla
    setFeedbackMensaje(`✅ Reserva confirmada para ${nuevaReserva.maquina_nombre}`);
    setTimeout(() => setFeedbackMensaje(null), 4000);

    // 3. Ejecutar llamadas a Supabase si está activo
    if (isUsingSupabase) {
      try {
        const ahora = new Date();
        const fin = new Date(ahora.getTime() + nuevaReserva.duracion_minutos * 60000);

        // Actualizar máquina
        await (supabase as any)
          .from('maquinas')
          .update({ estado: 'ocupada' })
          .eq('id', nuevaReserva.maquina_id);

        // Insertar reserva
        await (supabase as any).from('reservas').insert([
          {
            maquina_id: nuevaReserva.maquina_id,
            hora_inicio: ahora.toISOString(),
            hora_fin: fin.toISOString(),
            estado: 'activa',
          },
        ]);

        fetchMaquinasFromSupabase();
      } catch (e) {
        console.error('Error al sincronizar reserva con Supabase:', e);
      }
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md md:max-w-3xl lg:max-w-5xl flex-col bg-zinc-950 text-zinc-100 shadow-2xl relative select-none border-x border-zinc-800/40">
      {/* Header superior con selector/cambio de nombre */}
      <Header
        onOpenLogin={() => setIsAuthOpen(true)}
        nombreUsuario={nombreUsuarioDefault}
        onCambiarNombre={handleCambiarNombre}
      />

      {/* Indicador discreto de origen de datos */}
      <div className="bg-zinc-900/60 border-b border-zinc-800/60 px-4 py-1.5 sm:px-8 text-[11px] sm:text-xs flex items-center justify-between text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${isUsingSupabase ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
          Fuente DB: {isUsingSupabase ? 'Supabase Conectado (API 0002_cola_y_pantallas_fix.sql)' : 'Datos Mock Locales'}
        </span>
        <span className="font-mono text-zinc-500">TurnoFit TPS v0.1</span>
      </div>

      {/* Alerta/Aviso de Confirmación de Reserva en Pantalla */}
      {feedbackMensaje && (
        <div className="bg-emerald-500 text-zinc-950 font-bold px-4 py-2 text-center text-xs sm:text-sm animate-bounce shadow-lg">
          {feedbackMensaje}
        </div>
      )}

      {/* Visor modal de la cámara QR Global */}
      <QRScannerModal
        isOpen={isScannerGlobalOpen}
        onClose={() => setIsScannerGlobalOpen(false)}
        onScanSuccess={handleScanSuccess}
      />

      {/* Contenido de la vista activa */}
      <main className="flex-1 px-4 py-4 sm:px-8 md:px-12">
        {activeTab === 'estado' && (
          <EstadoMaquinasView
            maquinas={maquinas}
            onSeleccionarMaquina={handleSeleccionarMaquina}
            nombreUsuarioActual={nombreUsuarioDefault}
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
            nombreUsuarioDefault={nombreUsuarioDefault}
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
