export type EstadoMaquina = "libre" | "ocupada" | "fuera_de_servicio";

export interface Maquina {
  id: string;
  nombre: string;
  tipo: string;
  qr_code: string;
  tiempo_max_uso_minutos: number;
  estado: EstadoMaquina;
  created_at: string;
}

// id: `default gen_random_uuid()` -> opcional.
// tiempo_max_uso_minutos: `default 10` -> opcional.
// estado: `default 'libre'` -> opcional.
// created_at: `default now()` -> opcional.
export type MaquinaInsert = Omit<
  Maquina,
  "id" | "tiempo_max_uso_minutos" | "estado" | "created_at"
> & {
  id?: string;
  tiempo_max_uso_minutos?: number;
  estado?: EstadoMaquina;
  created_at?: string;
};

// id y created_at son inmutables una vez creada la fila.
export type MaquinaUpdate = Partial<Omit<Maquina, "id" | "created_at">>;
