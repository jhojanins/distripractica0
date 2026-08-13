import type { Usuario, UsuarioInsert, UsuarioUpdate } from "./usuarios";
import type { Maquina, MaquinaInsert, MaquinaUpdate } from "./maquinas";
import type { Reserva, ReservaInsert, ReservaUpdate } from "./reservas";
import type {
  ColaEspera,
  ColaEsperaInsert,
  ColaEsperaUpdate,
} from "./colaEspera";
import type { VistaPantallas } from "./vistaPantallas";

/**
 * Tipado manual que refleja supabase/migrations/0001_init.sql.
 * Se pasa como generic a createClient<Database>() para tener
 * autocompletado y chequeo de tipos en las consultas.
 */
export interface Database {
  public: {
    Tables: {
      usuarios: {
        Row: Usuario;
        Insert: UsuarioInsert;
        Update: UsuarioUpdate;
      };
      maquinas: {
        Row: Maquina;
        Insert: MaquinaInsert;
        Update: MaquinaUpdate;
      };
      reservas: {
        Row: Reserva;
        Insert: ReservaInsert;
        Update: ReservaUpdate;
      };
      cola_espera: {
        Row: ColaEspera;
        Insert: ColaEsperaInsert;
        Update: ColaEsperaUpdate;
      };
    };
    Views: {
      vista_pantallas: {
        Row: VistaPantallas;
      };
    };
  };
}
