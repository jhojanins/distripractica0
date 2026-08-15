"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@turnofit/shared";
import type { PantallasEstado } from "@turnofit/shared";

const PRIORIDAD_ESTADO: Record<string, number> = {
  ocupada: 0,
  libre: 1,
  fuera_de_servicio: 2,
};

const ESTADO_LABEL: Record<string, string> = {
  libre: "Libre",
  ocupada: "Ocupada",
  fuera_de_servicio: "Fuera de servicio",
};

const ESTADO_ESTILO: Record<string, { punto: string; texto: string; badge: string; borde: string }> = {
  libre: {
    punto: "bg-emerald-400",
    texto: "text-emerald-400",
    badge: "bg-emerald-500 text-black",
    borde: "border-l-emerald-500",
  },
  ocupada: {
    punto: "bg-red-400",
    texto: "text-red-400",
    badge: "bg-red-500 text-white",
    borde: "border-l-red-500",
  },
  fuera_de_servicio: {
    punto: "bg-gray-500",
    texto: "text-gray-400",
    badge: "bg-gray-600 text-gray-200",
    borde: "border-l-gray-600",
  },
};

function minutosDesde(iso: string | null): number | null {
  if (!iso) return null;
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
}

function minutosHasta(iso: string | null): number | null {
  if (!iso) return null;
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 60000));
}

const RECIEN_RESERVADA_MINUTOS = 5;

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

  // Solo para que los "hace X min" se vayan actualizando solos aunque no
  // haya cambios nuevos en la base (no dispara ningún fetch).
  const [, refrescarReloj] = useState(0);
  useEffect(() => {
    const id = setInterval(() => refrescarReloj((t) => t + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  // Prioridad: ocupadas primero (las recién reservadas arriba de todo),
  // después libres, después fuera de servicio. Todas las máquinas se
  // siguen mostrando siempre, esto solo cambia el orden.
  const maquinasOrdenadas = useMemo(() => {
    return [...maquinas].sort((a, b) => {
      const pa = PRIORIDAD_ESTADO[a.maquina_estado] ?? 3;
      const pb = PRIORIDAD_ESTADO[b.maquina_estado] ?? 3;
      if (pa !== pb) return pa - pb;

      if (a.maquina_estado === "ocupada") {
        return new Date(b.hora_inicio ?? 0).getTime() - new Date(a.hora_inicio ?? 0).getTime();
      }
      return a.maquina_nombre.localeCompare(b.maquina_nombre);
    });
  }, [maquinas]);

  const recienReservadas = maquinasOrdenadas.filter(
    (m) =>
      m.maquina_estado === "ocupada" &&
      m.hora_inicio &&
      (minutosDesde(m.hora_inicio) ?? Infinity) <= RECIEN_RESERVADA_MINUTOS
  );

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
    <main className="min-h-screen bg-black p-8 text-white lg:p-10">
      <header className="mb-8 flex items-center justify-between border-b border-gray-800 pb-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-lg font-extrabold text-black shadow-lg shadow-emerald-500/30">
            TF
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tight text-white lg:text-5xl">
            TurnoFit
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
          </span>
          <span className="font-mono text-xs uppercase tracking-widest text-emerald-500 lg:text-sm">
            Realtime conectado
          </span>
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
        <div className="grid gap-8 pb-40 xl:grid-cols-[2fr_1fr]">
          {/* Lista completa: todas las máquinas, ocupadas primero y entre
              ellas, la reservada más recientemente arriba de todo. */}
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
              <span className="h-3 w-0.5 bg-gray-600" />
              Todas las máquinas ({maquinasOrdenadas.length})
            </h2>
            <div className="divide-y divide-gray-800 overflow-hidden rounded-2xl border border-gray-800 bg-gray-950/60">
              {maquinasOrdenadas.map((item) => {
                const estilo = ESTADO_ESTILO[item.maquina_estado] ?? ESTADO_ESTILO.fuera_de_servicio;
                const min = minutosDesde(item.hora_inicio);
                const esReciente = item.maquina_estado === "ocupada" && min !== null && min <= RECIEN_RESERVADA_MINUTOS;
                const restante = minutosHasta(item.hora_fin);

                return (
                  <div
                    key={item.maquina_id}
                    className={`flex items-center gap-5 border-l-4 px-6 py-4 transition-colors duration-500 ${estilo.borde} ${
                      esReciente ? "bg-red-500/10" : ""
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${estilo.punto}`} />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-xl font-bold lg:text-2xl">{item.maquina_nombre}</h3>
                        {esReciente && (
                          <span className="shrink-0 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-white">
                            Nueva
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs uppercase tracking-widest text-gray-500">{item.maquina_tipo}</p>
                    </div>

                    <div className="hidden shrink-0 text-right sm:block">
                      {item.maquina_estado === "ocupada" && item.usuario_nombre ? (
                        <>
                          <p className="text-base font-semibold text-white lg:text-lg">{item.usuario_nombre}</p>
                          <p className="text-xs text-gray-500">
                            {min !== null && min < 1 ? "recién empezó" : `hace ${min} min`}
                            {restante !== null && ` · quedan ~${restante} min`}
                          </p>
                        </>
                      ) : item.maquina_estado === "libre" ? (
                        <p className="text-sm font-semibold text-emerald-400">¡Escaneá para usar!</p>
                      ) : (
                        <p className="text-sm text-gray-500">No disponible</p>
                      )}
                    </div>

                    {item.en_cola > 0 && (
                      <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-900 px-3 py-1.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                          +{item.en_cola}
                        </span>
                        <span className="hidden text-xs text-gray-400 lg:inline">en cola</span>
                      </div>
                    )}

                    <span
                      className={`hidden shrink-0 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest md:inline-block ${estilo.badge}`}
                    >
                      {ESTADO_LABEL[item.maquina_estado] ?? item.maquina_estado}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Actividad reciente: destaca lo que se acaba de reservar,
              para que se note al toque sin tener que leer toda la lista. */}
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
              <span className="h-3 w-0.5 bg-red-500" />
              Actividad reciente
            </h2>

            {recienReservadas.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-800 p-6 text-center text-sm text-gray-600">
                Nadie reservó una máquina en los últimos {RECIEN_RESERVADA_MINUTOS} minutos.
              </div>
            ) : (
              <div className="space-y-3">
                {recienReservadas.map((item) => {
                  const min = minutosDesde(item.hora_inicio);
                  return (
                    <div
                      key={item.maquina_id}
                      className="relative overflow-hidden rounded-2xl border border-red-500/40 bg-red-950/20 p-5 shadow-[0_0_40px_-15px_rgba(239,68,68,0.4)]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-red-400" />
                        </span>
                        <span className="text-[11px] font-extrabold uppercase tracking-widest text-red-400">
                          {min !== null && min < 1 ? "Justo ahora" : `Hace ${min} min`}
                        </span>
                      </div>
                      <h3 className="mt-2 text-2xl font-black leading-tight">{item.maquina_nombre}</h3>
                      <p className="mt-1 text-sm text-gray-300">
                        Reservada por <span className="font-semibold text-white">{item.usuario_nombre}</span>
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="fixed bottom-8 right-8 w-72 overflow-hidden rounded-2xl border border-gray-700 bg-black/70 shadow-2xl backdrop-blur-md lg:w-80">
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
