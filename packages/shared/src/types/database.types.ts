import type { Usuario, UsuarioInsert, UsuarioUpdate } from "./usuarios";
import type { Maquina, MaquinaInsert, MaquinaUpdate } from "./maquinas";
import type { Reserva, ReservaInsert, ReservaUpdate } from "./reservas";
import type {
  ColaEspera,
  ColaEsperaInsert,
  ColaEsperaUpdate,
} from "./colaEspera";
import type { VistaPantallas } from "./vistaPantallas";
import type { PantallasEstado } from "./pantallasEstado";

/**
 * Tipado manual que refleja supabase/migrations/0001_init.sql y
 * 0002_cola_y_pantallas_fix.sql. Se pasa como generic a
 * createClient<Database>() para autocompletado y chequeo de tipos.
 *
 * `Relationships` es obligatorio para @supabase/postgrest-js (permite
 * tipar selects con embeds, ej. `.from("reservas").select("*, usuarios(nombre)")`).
 * Los nombres de FK siguen la convención por defecto de Postgres
 * (`<tabla>_<columna>_fkey`) ya que las migraciones no las nombran a mano.
 */
export interface Database {
  public: {
    Tables: {
      usuarios: {
        Row: Usuario;
        Insert: UsuarioInsert;
        Update: UsuarioUpdate;
        Relationships: [];
      };
      maquinas: {
        Row: Maquina;
        Insert: MaquinaInsert;
        Update: MaquinaUpdate;
        Relationships: [];
      };
      reservas: {
        Row: Reserva;
        Insert: ReservaInsert;
        Update: ReservaUpdate;
        Relationships: [
          {
            foreignKeyName: "reservas_usuario_id_fkey";
            columns: ["usuario_id"];
            isOneToOne: false;
            referencedRelation: "usuarios";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reservas_maquina_id_fkey";
            columns: ["maquina_id"];
            isOneToOne: false;
            referencedRelation: "maquinas";
            referencedColumns: ["id"];
          },
        ];
      };
      cola_espera: {
        Row: ColaEspera;
        Insert: ColaEsperaInsert;
        Update: ColaEsperaUpdate;
        Relationships: [
          {
            foreignKeyName: "cola_espera_usuario_id_fkey";
            columns: ["usuario_id"];
            isOneToOne: false;
            referencedRelation: "usuarios";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cola_espera_maquina_id_fkey";
            columns: ["maquina_id"];
            isOneToOne: false;
            referencedRelation: "maquinas";
            referencedColumns: ["id"];
          },
        ];
      };
      // Tabla de solo lectura para 'anon'/'authenticated' (migración 0002):
      // la mantienen triggers de maquinas/reservas/cola_espera. Nadie
      // escribe acá desde el cliente.
      pantallas_estado: {
        Row: PantallasEstado;
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "pantallas_estado_maquina_id_fkey";
            columns: ["maquina_id"];
            isOneToOne: true;
            referencedRelation: "maquinas";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      // Vista de solo lectura de 0001. Obsoleta para las TVs desde 0002
      // (usar la tabla `pantallas_estado` en su lugar, que sí soporta
      // Realtime con 'anon' e incluye la cola de espera).
      vista_pantallas: {
        Row: VistaPantallas;
        Relationships: [];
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
