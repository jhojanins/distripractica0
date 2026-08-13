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

export type MaquinaInsert = Omit<Maquina, "id" | "created_at" | "estado"> & {
  id?: string;
  created_at?: string;
  estado?: EstadoMaquina;
};

export type MaquinaUpdate = Partial<Omit<Maquina, "id">>;
