-- TurnoFit: esquema inicial (usuarios, maquinas, reservas, cola_espera)
-- + RLS + triggers de negocio + liberación automática + Realtime + vista pública.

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

-- Evita la doble reserva a nivel de concurrencia real: solo puede existir
-- UNA reserva 'activa' por máquina en cualquier momento. Esta es la
-- garantía de fondo; el trigger validar_reserva() de más abajo solo
-- da un mensaje de error legible antes de llegar a esta restricción.
create unique index reservas_una_activa_por_maquina
  on public.reservas (maquina_id)
  where (estado = 'activa');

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
-- Validación de reservas
--
-- - La máquina debe existir y no estar 'fuera_de_servicio'.
-- - No puede haber dos reservas 'activa' simultáneas en la misma
--   máquina (mensaje legible; la garantía dura es el índice único
--   parcial reservas_una_activa_por_maquina creado arriba).
-- - La duración de la reserva no puede superar tiempo_max_uso_minutos.
-- ============================================================

create function public.validar_reserva()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_maquina public.maquinas%rowtype;
begin
  select * into v_maquina from public.maquinas where id = new.maquina_id;

  if not found then
    raise exception 'La máquina % no existe', new.maquina_id;
  end if;

  if v_maquina.estado = 'fuera_de_servicio' then
    raise exception 'La máquina "%" está fuera de servicio', v_maquina.nombre;
  end if;

  if new.estado = 'activa' then
    if exists (
      select 1 from public.reservas
      where maquina_id = new.maquina_id
        and estado = 'activa'
        and id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid)
    ) then
      raise exception 'La máquina "%" ya tiene una reserva activa', v_maquina.nombre;
    end if;

    if (new.hora_fin - new.hora_inicio) > (v_maquina.tiempo_max_uso_minutos || ' minutes')::interval then
      raise exception 'La reserva excede el tiempo máximo permitido (% minutos) para esta máquina',
        v_maquina.tiempo_max_uso_minutos;
    end if;
  end if;

  return new;
end;
$$;

create trigger before_reserva_insert_update
before insert or update on public.reservas
for each row execute function public.validar_reserva();

-- ============================================================
-- Sincronización automática del estado de la máquina
--
-- Al crear/activar una reserva -> máquina 'ocupada'.
-- Al completar/cancelar la reserva activa -> máquina vuelve a 'libre'
-- (salvo que un admin la haya puesto 'fuera_de_servicio' manualmente).
-- ============================================================

create function public.sincronizar_estado_maquina()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.estado = 'activa' then
      update public.maquinas set estado = 'ocupada' where id = new.maquina_id;
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if new.estado = 'activa' and old.estado <> 'activa' then
      update public.maquinas set estado = 'ocupada' where id = new.maquina_id;
    elsif old.estado = 'activa' and new.estado <> 'activa' then
      update public.maquinas
      set estado = 'libre'
      where id = new.maquina_id and estado <> 'fuera_de_servicio';
    end if;
    return new;
  end if;

  return new;
end;
$$;

create trigger after_reserva_insert_update
after insert or update on public.reservas
for each row execute function public.sincronizar_estado_maquina();

-- ============================================================
-- Liberación automática de reservas vencidas
--
-- Marca 'completada' toda reserva 'activa' cuyo hora_fin ya pasó.
-- El UPDATE dispara sincronizar_estado_maquina(), que libera la
-- máquina automáticamente. Programada cada minuto con pg_cron.
--
-- IMPORTANTE: pg_cron debe habilitarse antes desde el Dashboard de
-- Supabase (Database > Extensions), no alcanza con este script.
-- ============================================================

create function public.liberar_reservas_vencidas()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_filas integer;
begin
  update public.reservas
  set estado = 'completada'
  where estado = 'activa'
    and hora_fin < now();

  get diagnostics v_filas = row_count;
  return v_filas;
end;
$$;

grant execute on function public.liberar_reservas_vencidas() to service_role;

create extension if not exists pg_cron with schema extensions;

select cron.schedule(
  'liberar-reservas-vencidas',
  '* * * * *',
  $$select public.liberar_reservas_vencidas();$$
);

-- ============================================================
-- Cola de espera: posición automática y reordenamiento
--
-- Si el cliente no manda 'posicion', se asigna la siguiente
-- disponible para esa máquina. Al salir alguien de la cola,
-- se recorren las posiciones de los que quedan para no dejar huecos.
-- ============================================================

create function public.asignar_posicion_cola()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.posicion is null then
    select coalesce(max(posicion), 0) + 1
    into new.posicion
    from public.cola_espera
    where maquina_id = new.maquina_id;
  end if;
  return new;
end;
$$;

create trigger before_cola_espera_insert
before insert on public.cola_espera
for each row execute function public.asignar_posicion_cola();

create function public.reordenar_cola()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.cola_espera
  set posicion = posicion - 1
  where maquina_id = old.maquina_id
    and posicion > old.posicion;
  return old;
end;
$$;

create trigger after_cola_espera_delete
after delete on public.cola_espera
for each row execute function public.reordenar_cola();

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

-- ============================================================
-- Realtime (WebSockets)
--
-- Las vistas NO se pueden agregar a una publicación de Postgres,
-- así que las TVs deben suscribirse por Realtime directamente a
-- 'maquinas' y 'reservas' (y usar vista_pantallas solo para el
-- select inicial por HTTP).
-- ============================================================

alter publication supabase_realtime add table public.maquinas;
alter publication supabase_realtime add table public.reservas;
alter publication supabase_realtime add table public.cola_espera;