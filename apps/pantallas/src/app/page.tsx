"use client";

import { useEffect, useState } from "react";
import { supabase } from "@turnofit/shared";
import type { PantallasEstado } from "@turnofit/shared";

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
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-4xl animate-pulse font-bold tracking-widest">Sincronizando...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white p-10 flex flex-col">
      <header className="flex justify-between items-center mb-16 border-b border-gray-800 pb-6">
        <h1 className="text-7xl font-extrabold text-emerald-500 tracking-tight">
          TurnoFit
        </h1>
        <div className="text-right">
          <p className="text-3xl font-semibold text-gray-400">Estado en Vivo</p>
          <div className="flex items-center gap-2 mt-2 justify-end">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-sm text-green-500 font-mono uppercase tracking-widest">Realtime Conectado</span>
          </div>
        </div>
      </header>

      {maquinas.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center border-4 border-dashed border-gray-700 rounded-[2rem] p-10">
          <p className="text-4xl text-gray-400 font-semibold mb-4">No hay datos en la pantalla</p>
          <p className="text-xl text-gray-500 text-center max-w-2xl">
            Asegúrate de que el backend esté alimentando correctamente la tabla <code className="bg-gray-800 p-1 rounded text-emerald-400">pantallas_estado</code>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
          {maquinas.map((item) => (
            <div
              key={item.maquina_id}
              className={`p-10 rounded-[2rem] border-8 flex flex-col justify-between min-h-[350px] shadow-2xl transition-all duration-500 ${item.maquina_estado === 'libre' ? 'border-green-500 bg-green-900/30' :
                  item.maquina_estado === 'ocupada' ? 'border-red-500 bg-red-900/30' :
                    'border-gray-600 bg-gray-900'
                }`}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-5xl font-black leading-tight w-3/4">{item.maquina_nombre}</h2>
                  {item.en_cola > 0 && (
                    <div className="bg-emerald-600 text-white rounded-full h-16 w-16 flex items-center justify-center text-2xl font-bold shadow-lg">
                      +{item.en_cola}
                    </div>
                  )}
                </div>

                <div className={`inline-block px-6 py-2 rounded-full text-2xl font-bold uppercase tracking-widest mt-2 ${item.maquina_estado === 'libre' ? 'bg-green-500 text-black' :
                    item.maquina_estado === 'ocupada' ? 'bg-red-500 text-white' :
                      'bg-gray-600 text-gray-300'
                  }`}>
                  {item.maquina_estado.replace('_', ' ')}
                </div>
              </div>

              <div className="mt-8">
                {item.maquina_estado === 'ocupada' && item.usuario_nombre ? (
                  <div className="bg-black/50 p-6 rounded-2xl border border-red-500/30">
                    <p className="text-2xl text-gray-400 uppercase tracking-wider mb-2">En Uso Por</p>
                    <p className="text-4xl font-bold text-white">{item.usuario_nombre}</p>

                    {item.siguiente_nombre && (
                      <p className="text-xl text-emerald-400 mt-4">
                        <span className="text-gray-500">Siguiente:</span> {item.siguiente_nombre}
                      </p>
                    )}
                  </div>
                ) : item.maquina_estado === 'libre' ? (
                  <div className="bg-black/50 p-6 rounded-2xl border border-green-500/30 text-center flex items-center justify-center min-h-[120px]">
                    <p className="text-3xl font-bold text-green-400">¡ESCANEA PARA USAR!</p>
                  </div>
                ) : null}
              </div>
            </div>
          ))}

          <div className="fixed bottom-10 right-10 w-80 shadow-2xl rounded-2xl overflow-hidden border border-gray-700 bg-black/50 backdrop-blur-md hover:scale-105 transition-transform">
            <iframe
              style={{ borderRadius: '16px' }}
              src="https://open.spotify.com/embed/playlist/37i9dQZF1DX76Wlfdnj7AP?utm_source=generator&theme=0" // Playlist de Gym "Beast Mode"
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