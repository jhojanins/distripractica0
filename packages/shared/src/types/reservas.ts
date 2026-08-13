export type EstadoReserva = "activa" | "completada" | "cancelada";

export interface Reserva {
  id: string;
  usuario_id: string;
  maquina_id: string;
  hora_inicio: string;
  hora_fin: string;
  estado: EstadoReserva;
  created_at: string;
}

export type ReservaInsert = Omit<
  Reserva,
  "id" | "created_at" | "estado" | "hora_inicio"
> & {
  id?: string;
  created_at?: string;
  estado?: EstadoReserva;
  hora_inicio?: string;
};

export type ReservaUpdate = Partial<Omit<Reserva, "id">>;
