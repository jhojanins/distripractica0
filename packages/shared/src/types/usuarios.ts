export type RolUsuario = "admin" | "usuario";

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: RolUsuario;
  created_at: string;
}

export type UsuarioInsert = Omit<Usuario, "created_at"> & {
  created_at?: string;
};

export type UsuarioUpdate = Partial<Omit<Usuario, "id">>;
