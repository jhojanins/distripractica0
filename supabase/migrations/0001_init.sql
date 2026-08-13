-- TurnoFit: esquema inicial (usuarios, maquinas, reservas, cola_espera)
-- + RLS básico + vista pública para las pantallas.

create extension if not exists pgcrypto;

-- ============================================================
-- Tablas
-- ============================================================

-- usuarios: extiende auth.users (Supabase Auth) 1 a 1.
create table public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null,
  email text not null unique,
  rol text not null default 'usuario' check (rol in ('admin', 'usuario')),
  created_at timestamptz not null default now()
);

create table public.maquinas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  tipo text not null,
  qr_code text not null unique,
  tiempo_max_uso_minutos integer not null default 10
    check (tiempo_max_uso_minutos between 1 and 60),
  estado text not null default 'libre'
    check (estado in ('libre', 'ocupada', 'fuera_de_servicio')),
  created_at timestamptz not null default now()
);

create table public.reservas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  maquina_id uuid not null references public.maquinas (id) on delete cascade,
  hora_inicio timestamptz not null default now(),
  hora_fin timestamptz not null,
  estado text not null default 'activa'
    check (estado in ('activa', 'completada', 'cancelada')),
  created_at timestamptz not null default now(),
  constraint reservas_hora_fin_check check (hora_fin > hora_inicio)
);

create table public.cola_espera (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  maquina_id uuid not null references public.maquinas (id) on delete cascade,
  posicion integer not null check (posicion > 0),
  fecha timestamptz not null default now()
);

create index reservas_maquina_id_estado_idx on public.reservas (maquina_id, estado);
create index reservas_usuario_id_idx on public.reservas (usuario_id);
create index cola_espera_maquina_id_posicion_idx on public.cola_espera (maquina_id, posicion);
create index cola_espera_usuario_id_idx on public.cola_espera (usuario_id);

-- ============================================================
-- Alta automática de usuarios al registrarse (Supabase Auth)
-- ============================================================

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.usuarios (id, nombre, email, rol)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nombre', new.email),
    new.email,
    'usuario'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============================================================
-- Helper: ¿el usuario autenticado es admin?
-- ============================================================

create function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.usuarios
    where id = auth.uid() and rol = 'admin'
  );
$$;

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.usuarios enable row level security;
alter table public.maquinas enable row level security;
alter table public.reservas enable row level security;
alter table public.cola_espera enable row level security;

-- usuarios: cada quien ve y edita solo su propia fila.
create policy "usuarios_select_propio"
on public.usuarios for select
to authenticated
using (auth.uid() = id or public.is_admin());

create policy "usuarios_update_propio"
on public.usuarios for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- maquinas: cualquiera puede leer (login o no); solo admin escribe.
create policy "maquinas_select_publico"
on public.maquinas for select
to anon, authenticated
using (true);

create policy "maquinas_insert_admin"
on public.maquinas for insert
to authenticated
with check (public.is_admin());

create policy "maquinas_update_admin"
on public.maquinas for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "maquinas_delete_admin"
on public.maquinas for delete
to authenticated
using (public.is_admin());

-- reservas: cada usuario ve/crea/edita solo las suyas; admin ve todo.
create policy "reservas_select_propias"
on public.reservas for select
to authenticated
using (auth.uid() = usuario_id or public.is_admin());

create policy "reservas_insert_propias"
on public.reservas for insert
to authenticated
with check (auth.uid() = usuario_id);

create policy "reservas_update_propias"
on public.reservas for update
to authenticated
using (auth.uid() = usuario_id or public.is_admin())
with check (auth.uid() = usuario_id or public.is_admin());

create policy "reservas_delete_propias"
on public.reservas for delete
to authenticated
using (auth.uid() = usuario_id or public.is_admin());

-- cola_espera: cada usuario ve/crea/borra solo su propia posición; admin ve todo.
create policy "cola_espera_select_propia"
on public.cola_espera for select
to authenticated
using (auth.uid() = usuario_id or public.is_admin());

create policy "cola_espera_insert_propia"
on public.cola_espera for insert
to authenticated
with check (auth.uid() = usuario_id);

create policy "cola_espera_delete_propia"
on public.cola_espera for delete
to authenticated
using (auth.uid() = usuario_id or public.is_admin());

-- ============================================================
-- Vista pública para las pantallas (TVs)
--
-- Expone estado de máquinas y reservas activas, sin datos sensibles
-- de usuarios (solo nombre, nunca email). Al ejecutarse con los
-- permisos del owner de la vista (no del caller), puede leer las
-- tablas protegidas por RLS de arriba sin exponerlas directamente.
-- ============================================================

create view public.vista_pantallas as
select
  m.id as maquina_id,
  m.nombre as maquina_nombre,
  m.tipo as maquina_tipo,
  m.estado as maquina_estado,
  r.id as reserva_id,
  r.hora_inicio,
  r.hora_fin,
  r.estado as reserva_estado,
  u.nombre as usuario_nombre
from public.maquinas m
left join public.reservas r
  on r.maquina_id = m.id and r.estado = 'activa'
left join public.usuarios u
  on u.id = r.usuario_id;

grant select on public.vista_pantallas to anon, authenticated;
