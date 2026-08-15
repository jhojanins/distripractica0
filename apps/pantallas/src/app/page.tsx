"use client";

import { useEffect, useState } from "react";
import { supabase } from "@turnofit/shared";
import type { PantallasEstado } from "@turnofit/shared";

const ESTADO_ESTILO: Record<string, { borde: string; fondo: string; glow: string; badge: string }> = {
  libre: {
    borde: "border-emerald-500",
    fondo: "bg-emerald-950/30",
    glow: "shadow-[0_0_60px_-15px_rgba(16,185,129,0.35)]",
    badge: "bg-emerald-500 text-black",
  },
  ocupada: {
    borde: "border-red-500",
    fondo: "bg-red-950/30",
    glow: "shadow-[0_0_60px_-15px_rgba(239,68,68,0.35)]",
    badge: "bg-red-500 text-white",
  },
  fuera_de_servicio: {
    borde: "border-gray-600",
    fondo: "bg-gray-900",
    glow: "",
    badge: "bg-gray-600 text-gray-300",
  },
};

export default function PantallasPage() {
  const [maquinas, setMaquinas] = useState<PantallasEstado[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // 1. Función para traer la información completa (se usa al inicio y cuando hay cambios)
    const fetchDatosIniciales = async () => {
      const { data, error } = await supabase
        .from("pantallas_estado")
        .select("*")
        .order("maquina_nombre", { ascending: true }); // Ordenamos alfabéticamente para que las tarjetas no salten de lugar

      if (error) {
        console.error("Error al consultar Supabase:", error.message);
      }

      setMaquinas(data || []);
      setCargando(false);
    };

    // Llamada inicial al montar el componente
    fetchDatosIniciales();

    // 2. Suscripción a Supabase Realtime
    const channel = supabase
      .channel('cambios-estado-tv')
      .on(
        'postgres_changes',
        {
          event: '*', // Escuchamos INSERT, UPDATE y DELETE
          schema: 'public',
          table: 'pantallas_estado'
        },
        (payload) => {
          console.log('¡Cambio detectado por WebSockets!', payload);
          // Volvemos a pedir los datos para asegurar que la vista esté 100% sincronizada
          fetchDatosIniciales();
        }
      )
      .subscribe();

    // 3. Limpieza: Nos desuscribimos si la pantalla se apaga o el componente se desmonta
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (cargando) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-black text-white">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-xl font-extrabold text-black shadow-lg shadow-emerald-500/30">
          TF
        </div>
        <p className="animate-pulse text-2xl font-bold tracking-widest text-gray-400">Sincronizando...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <header className="mb-16 flex items-center justify-between border-b border-gray-800 pb-6">
        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-2xl font-extrabold text-black shadow-lg shadow-emerald-500/30">
            TF
          </div>
          <h1 className="text-7xl font-extrabold tracking-tight text-white">
            TurnoFit
          </h1>
        </div>
        <div className="text-right">
          <p className="text-3xl font-semibold text-gray-400">Estado en Vivo</p>
          <div className="mt-2 flex items-center justify-end gap-2">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
            </span>
            <span className="font-mono text-sm uppercase tracking-widest text-emerald-500">Realtime Conectado</span>
          </div>
        </div>
      </header>

      {maquinas.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[2rem] border-4 border-dashed border-gray-700 p-10">
          <p className="mb-4 text-4xl font-semibold text-gray-400">No hay datos en la pantalla</p>
          <p className="max-w-2xl text-center text-xl text-gray-500">
            Asegúrate de que el backend esté alimentando correctamente la tabla <code className="rounded bg-gray-800 p-1 text-emerald-400">pantallas_estado</code>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 xl:grid-cols-3">
          {maquinas.map((item) => {
            const estilo = ESTADO_ESTILO[item.maquina_estado] ?? ESTADO_ESTILO.fuera_de_servicio;
            return (
              <div
                key={item.maquina_id}
                className={`relative flex min-h-[350px] flex-col justify-between overflow-hidden rounded-[2rem] border-8 p-10 transition-all duration-500 ${estilo.borde} ${estilo.fondo} ${estilo.glow}`}
              >
                <div>
                  <div className="mb-4 flex items-start justify-between">
                    <h2 className="w-3/4 text-5xl font-black leading-tight">{item.maquina_nombre}</h2>
                    {item.en_cola > 0 && (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-2xl font-bold text-white shadow-lg">
                        +{item.en_cola}
                      </div>
                    )}
                  </div>

                  <div
                    className={`mt-2 inline-block rounded-full px-6 py-2 text-2xl font-bold uppercase tracking-widest ${estilo.badge}`}
                  >
                    {item.maquina_estado.replace('_', ' ')}
                  </div>
                </div>

                <div className="mt-8">
                  {item.maquina_estado === 'ocupada' && item.usuario_nombre ? (
                    <div className="rounded-2xl border border-red-500/30 bg-black/50 p-6">
                      <p className="mb-2 text-2xl uppercase tracking-wider text-gray-400">En Uso Por</p>
                      <p className="text-4xl font-bold text-white">{item.usuario_nombre}</p>

                      {item.siguiente_nombre && (
                        <p className="mt-4 text-xl text-emerald-400">
                          <span className="text-gray-500">Siguiente:</span> {item.siguiente_nombre}
                        </p>
                      )}
                    </div>
                  ) : item.maquina_estado === 'libre' ? (
                    <div className="flex min-h-[120px] items-center justify-center rounded-2xl border border-emerald-500/30 bg-black/50 text-center">
                      <p className="text-3xl font-bold text-emerald-400">¡ESCANEA PARA USAR!</p>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}

          <div className="fixed bottom-10 right-10 w-80 overflow-hidden rounded-2xl border border-gray-700 bg-black/50 shadow-2xl backdrop-blur-md transition-transform hover:scale-105">
            <iframe
              style={{ borderRadius: '16px' }}
              src="https://open.spotify.com/embed/playlist/37i9dQZF1DX76Wlfdnj7AP?utm_source=generator&theme=0"
              width="100%"
              height="152"
              frameBorder="0"
              allowFullScreen={false}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            ></iframe>
          </div>
        </div>
      )}
    </main>
  );
}
