export interface ColaEspera {
  id: string;
  usuario_id: string;
  maquina_id: string;
  posicion: number;
  fecha: string;
}

export type ColaEsperaInsert = Omit<ColaEspera, "id" | "fecha"> & {
  id?: string;
  fecha?: string;
};

export type ColaEsperaUpdate = Partial<Omit<ColaEspera, "id">>;
