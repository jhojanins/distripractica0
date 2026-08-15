import { supabase } from "@turnofit/shared";
import type { Maquina, TurnoCola } from "../types";

/** Máquinas + su estado en vivo (quién la usa, cuánta cola tiene), combinando `maquinas` y `pantallas_estado`. */
export async function fetchMaquinas(): Promise<Maquina[]> {
  const [{ data: maquinas, error: errorMaquinas }, { data: estados, error: errorEstados }] =
    await Promise.all([
      supabase.from("maquinas").select("*").order("nombre"),
      supabase.from("pantallas_estado").select("*"),
    ]);

  if (errorMaquinas) throw errorMaquinas;
  if (errorEstados) throw errorEstados;

  const estadoPorMaquina = new Map((estados ?? []).map((e) => [e.maquina_id, e]));

  return (maquinas ?? []).map((m) => {
    const estado = estadoPorMaquina.get(m.id);
    const tiempoRestanteMin = estado?.hora_fin
      ? Math.max(0, Math.round((new Date(estado.hora_fin).getTime() - Date.now()) / 60000))
      : undefined;

    return {
      id: m.id,
      nombre: m.nombre,
      tipo: m.tipo,
      qr_code: m.qr_code,
      tiempo_max_uso_minutos: m.tiempo_max_uso_minutos,
      estado: m.estado,
      usuario_actual: estado?.usuario_nombre ?? undefined,
      tiempo_restante_min: tiempoRestanteMin,
      cola_espera_count: estado?.en_cola ?? 0,
    };
  });
}

/** Los turnos de cola del usuario logueado (RLS solo deja ver los propios). */
export async function fetchMiCola(userId: string): Promise<TurnoCola[]> {
  const { data, error } = await supabase
    .from("cola_espera")
    .select("id, maquina_id, posicion, estado, maquinas(nombre)")
    .eq("usuario_id", userId)
    .in("estado", ["esperando", "notificado"])
    .order("posicion");

  if (error) throw error;

  return (data ?? []).map((c) => ({
    id: c.id,
    usuario_nombre: "",
    maquina_id: c.maquina_id,
    maquina_nombre: c.maquinas?.nombre ?? "Máquina",
    posicion: c.posicion,
    estado: c.estado as "esperando" | "notificado",
    estimado_minutos: 0, // se recalcula en page.tsx contra el estado en vivo de la máquina
  }));
}

export async function crearReserva(params: {
  usuarioId: string;
  maquinaId: string;
  duracionMinutos: number;
}) {
  const horaFin = new Date(Date.now() + params.duracionMinutos * 60_000);
  const { error } = await supabase.from("reservas").insert({
    usuario_id: params.usuarioId,
    maquina_id: params.maquinaId,
    hora_fin: horaFin.toISOString(),
  });
  return { error };
}

export async function unirseACola(params: { usuarioId: string; maquinaId: string }) {
  const { error } = await supabase.from("cola_espera").insert({
    usuario_id: params.usuarioId,
    maquina_id: params.maquinaId,
  });
  return { error };
}
