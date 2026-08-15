export type RolUsuario = "admin" | "usuario";

// `type` en vez de `interface`: postgrest-js exige que Row/Insert/Update
// satisfagan `Record<string, unknown>`, y una `interface` no lo cumple
// estructuralmente para TypeScript (aunque tenga los mismos campos) -
// con `interface` todas las consultas tipadas colapsan a `never`.
export type Usuario = {
  id: string;
  nombre: string;
  email: string;
  rol: RolUsuario;
  created_at: string;
};

// id: sin default en la BD (FK 1:1 a auth.users.id) -> permanece obligatorio.
// rol: `default 'usuario'` en la BD -> opcional.
// created_at: `default now()` en la BD -> opcional.
export type UsuarioInsert = Omit<Usuario, "rol" | "created_at"> & {
  rol?: RolUsuario;
  created_at?: string;
};

// id y created_at son inmutables una vez creada la fila.
export type UsuarioUpdate = Partial<Omit<Usuario, "id" | "created_at">>;
