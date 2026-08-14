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
      // Vista de solo lectura: no se puede hacer insert/update sobre ella.
      vista_pantallas: {
        Row: VistaPantallas;
        Insert: never;
        Update: never;
      };
    };
    Functions: {
      // public.is_admin() -> boolean, usado por las policies de RLS.
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      // public.liberar_reservas_vencidas() -> cantidad de filas liberadas.
      // Normalmente la dispara pg_cron; se expone para poder invocarla
      // manualmente (p. ej. desde el panel admin) via supabase.rpc(...).
      liberar_reservas_vencidas: {
        Args: Record<string, never>;
        Returns: number;
      };
    };
  };
}
