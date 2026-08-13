import type { EstadoMaquina } from "./maquinas";
import type { EstadoReserva } from "./reservas";

/** Fila expuesta a las pantallas públicas: sin datos sensibles del usuario (sin email). */
export interface VistaPantallas {
  maquina_id: string;
  maquina_nombre: string;
  maquina_tipo: string;
  maquina_estado: EstadoMaquina;
  reserva_id: string | null;
  hora_inicio: string | null;
  hora_fin: string | null;
  reserva_estado: EstadoReserva | null;
  usuario_nombre: string | null;
}
