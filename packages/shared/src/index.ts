export { supabase } from "./supabaseClient";
export { createSupabaseAdminClient } from "./supabaseAdminClient";

export type { Database } from "./types/database.types";
export type { Usuario, UsuarioInsert, UsuarioUpdate, RolUsuario } from "./types/usuarios";
export type {
  Maquina,
  MaquinaInsert,
  MaquinaUpdate,
  EstadoMaquina,
} from "./types/maquinas";
export type {
  Reserva,
  ReservaInsert,
  ReservaUpdate,
  EstadoReserva,
} from "./types/reservas";
export type {
  ColaEspera,
  ColaEsperaInsert,
  ColaEsperaUpdate,
  EstadoColaEspera,
} from "./types/colaEspera";
export type { VistaPantallas } from "./types/vistaPantallas";
export type { PantallasEstado } from "./types/pantallasEstado";
