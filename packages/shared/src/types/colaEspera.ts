export interface ColaEspera {
  id: string;
  usuario_id: string;
  maquina_id: string;
  posicion: number;
  fecha: string;
}

// id: `default gen_random_uuid()` -> opcional.
// posicion: sin default en la columna, pero el trigger
// asignar_posicion_cola() la autocompleta si viene null -> opcional.
// fecha: `default now()` -> opcional.
export type ColaEsperaInsert = Omit<ColaEspera, "id" | "posicion" | "fecha"> & {
  id?: string;
  posicion?: number;
  fecha?: string;
};

// id es inmutable una vez creada la fila.
export type ColaEsperaUpdate = Partial<Omit<ColaEspera, "id">>;
