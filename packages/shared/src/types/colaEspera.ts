export type EstadoColaEspera = "esperando" | "notificado" | "atendido" | "cancelado";

export type ColaEspera = {
  id: string;
  usuario_id: string;
  maquina_id: string;
  posicion: number;
  fecha: string;
  estado: EstadoColaEspera;
  notificado_at: string | null;
  resuelto_at: string | null;
};

// id: `default gen_random_uuid()` -> opcional.
// posicion: sin default en la columna, pero el trigger
// asignar_posicion_cola() la autocompleta si viene null -> opcional.
// fecha: `default now()` -> opcional.
// estado: `default 'esperando'` -> opcional.
// notificado_at / resuelto_at: los setean los triggers, nunca el cliente.
export type ColaEsperaInsert = Omit<
  ColaEspera,
  "id" | "posicion" | "fecha" | "estado" | "notificado_at" | "resuelto_at"
> & {
  id?: string;
  posicion?: number;
  fecha?: string;
  estado?: EstadoColaEspera;
};

// Solo 'estado' es editable desde el cliente: id/usuario_id/maquina_id/
// posicion/fecha son inmutables, y notificado_at/resuelto_at los setea
// el trigger reordenar_cola() al salir de la cola.
export type ColaEsperaUpdate = Pick<ColaEspera, "estado">;
