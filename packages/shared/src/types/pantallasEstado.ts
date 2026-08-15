import type { EstadoMaquina } from "./maquinas";

/**
 * Tabla `pantallas_estado` (migración 0002): lo que deben leer las TVs.
 * Mantenida por triggers (security definer) a partir de maquinas +
 * reservas + cola_espera. De solo lectura para 'anon'/'authenticated';
 * reemplaza a la vista `vista_pantallas` de 0001, que quedó obsoleta
 * porque las vistas no se pueden suscribir a Realtime.
 */
export type PantallasEstado = {
  maquina_id: string;
  maquina_nombre: string;
  maquina_tipo: string;
  maquina_estado: EstadoMaquina;
  hora_inicio: string | null;
  hora_fin: string | null;
  usuario_nombre: string | null;
  en_cola: number;
  siguiente_nombre: string | null;
  updated_at: string;
};
