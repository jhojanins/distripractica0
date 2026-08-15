"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Las páginas del panel son Server Components: traen datos frescos al
 * navegar o recargar, pero no se enteran solas de cambios hechos desde
 * otra pestaña/app. Este componente no renderiza nada: solo escucha
 * Realtime y llama a router.refresh() para volver a pedirle los datos
 * al servidor sin perder el estado de la página (sin full reload).
 *
 * Usa el cliente de admin (no el genérico de @turnofit/shared): tiene
 * que ir autenticado con la sesión real, porque las policies de RLS de
 * `reservas`/`cola_espera` no dejan leer nada a una conexión anónima
 * (ni siquiera para recibir el evento de cambio por Realtime).
 */
export function RealtimeRefresher({ tablas }: { tablas: string[] }) {
  const router = useRouter();
  const clave = tablas.join(",");
  const supabaseRef = useRef(createClient());

  useEffect(() => {
    const supabase = supabaseRef.current;
    const channel = supabase.channel(`admin-refresh-${clave}-${Date.now()}`);

    clave.split(",").forEach((tabla) => {
      channel.on("postgres_changes", { event: "*", schema: "public", table: tabla }, () => {
        router.refresh();
      });
    });

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [clave, router]);

  return null;
}
