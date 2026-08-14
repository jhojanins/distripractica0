-- TurnoFit: fixes sobre 0001_init.sql
-- 1) Escalación de rol (usuario no puede auto-promoverse a admin)
-- 2) Cola de espera: promoción automática + historial que no se borra
-- 3) Pantallas (TVs): tabla dedicada para que Realtime funcione con 'anon'
--    e incluir la cola de espera, que vista_pantallas no mostraba.

-- ============================================================
-- 1) Fix: impedir que un usuario cambie su propio 'rol'
--
-- La policy usuarios_update_propio original solo validaba
-- auth.uid() = id, sin restringir columnas: cualquier usuario
-- autenticado podía hacer UPDATE usuarios SET rol = 'admin'
-- WHERE id = auth.uid() y auto-promoverse.
-- ============================================================

create function public.proteger_rol_usuario()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.rol <> old.rol and not public.is_admin() then
    raise exception 'No tenés permiso para cambiar tu propio rol';
  end if;
  return new;
end;
$$;

create trigger before_usuarios_update_rol
before update on public.usuarios
for each row execute function public.proteger_rol_usuario();

-- La policy original solo dejaba a cada usuario editar su propia
-- fila; un admin no podía editar filas de otros (necesario para
-- poder ascender/degradar roles desde el panel MIS).
drop policy if exists "usuarios_update_propio" on public.usuarios;

create policy "usuarios_update_propio_o_admin"
on public.usuarios for update
to authenticated
using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

-- ============================================================
-- 2) Cola de espera: de "borrado físico" a "estado"
--
-- Antes: salir de la cola = DELETE físico -> se perdía el dato
-- para reportes ("cuántas veces se activó la cola por máquina").
-- Ahora: la fila queda para siempre, solo cambia de estado.
-- Esto también deja lista la promoción automática al liberarse
-- una máquina.
-- ============================================================

alter table public.cola_espera
  add column estado text not null default 'esperando'
    check (estado in ('esperando', 'notificado', 'atendido', 'cancelado')),
  add column notificado_at timestamptz,
  add column resuelto_at timestamptz;

-- Ya no se borra: se cancela (UPDATE estado = 'cancelado').
drop policy if exists "cola_espera_delete_propia" on public.cola_espera;

create policy "cola_espera_update_propia"
on public.cola_espera for update
to authenticated
using (auth.uid() = usuario_id or public.is_admin())
with check (auth.uid() = usuario_id or public.is_admin());

-- Evita anotarse dos veces en la fila activa de la misma máquina
-- (no bloquea volver a anotarse después, ya que el índice es
-- parcial: solo mira filas 'esperando'/'notificado').
create unique index cola_espera_activa_unica
  on public.cola_espera (usuario_id, maquina_id)
  where (estado in ('esperando', 'notificado'));

-- asignar_posicion_cola: la posición ahora se calcula solo contra
-- la fila ACTIVA (si no, un usuario 'atendido' hace 3 días seguiría
-- contando para el cálculo del siguiente número).
create or replace function public.asignar_posicion_cola()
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
    where maquina_id = new.maquina_id
      and estado in ('esperando', 'notificado');
  end if;
  return new;
end;
$$;

-- reordenar_cola: ahora dispara con UPDATE (salida = pasar a
-- 'atendido'/'cancelado'), no con DELETE. La fila queda como
-- historial permanente.
drop trigger if exists after_cola_espera_delete on public.cola_espera;
drop function if exists public.reordenar_cola();

create function public.reordenar_cola()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.estado in ('atendido', 'cancelado')
     and old.estado not in ('atendido', 'cancelado') then
    new.resuelto_at := now();
    update public.cola_espera
    set posicion = posicion - 1
    where maquina_id = old.maquina_id
      and estado in ('esperando', 'notificado')
      and posicion > old.posicion;
  end if;
  return new;
end;
$$;

create trigger before_cola_espera_update_salida
before update on public.cola_espera
for each row execute function public.reordenar_cola();

-- Promoción automática: marca como 'notificado' al primero en la
-- fila (deja el dato listo para que la app le avise / le cree
-- automáticamente la reserva, según decidan).
create function public.notificar_siguiente_en_cola(p_maquina_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.cola_espera
  set estado = 'notificado', notificado_at = now()
  where id = (
    select id from public.cola_espera
    where maquina_id = p_maquina_id
      and estado = 'esperando'
    order by posicion asc
    limit 1
  );
end;
$$;

-- Enganchar la promoción al momento en que la máquina se libera.
create or replace function public.sincronizar_estado_maquina()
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

      perform public.notificar_siguiente_en_cola(new.maquina_id);
    end if;
    return new;
  end if;

  return new;
end;
$$;

-- ============================================================
-- 3) Pantallas (TVs): tabla dedicada en vez de Realtime directo
--    sobre reservas/cola_espera
--
-- Problema real: Postgres Changes de Supabase respeta RLS según
-- el rol de la conexión. reservas y cola_espera solo tienen
-- policies 'to authenticated'; si las TVs se conectan como 'anon'
-- (sin login, como pide el requerimiento), nunca iban a recibir
-- esos cambios en tiempo real.
--
-- Solución: una tabla de solo-lectura para 'anon', mantenida por
-- triggers (security definer), que además incluye la cola de
-- espera -algo que vista_pantallas no mostraba.
-- ============================================================

create table public.pantallas_estado (
  maquina_id uuid primary key references public.maquinas (id) on delete cascade,
  maquina_nombre text not null,
  maquina_tipo text not null,
  maquina_estado text not null,
  hora_inicio timestamptz,
  hora_fin timestamptz,
  usuario_nombre text,
  en_cola integer not null default 0,
  siguiente_nombre text,
  updated_at timestamptz not null default now()
);

alter table public.pantallas_estado enable row level security;

create policy "pantallas_estado_select_publico"
on public.pantallas_estado for select
to anon, authenticated
using (true);

-- Sin policies de insert/update/delete para anon/authenticated:
-- solo la escriben las funciones security definer de abajo.

create function public.refrescar_pantalla_estado(p_maquina_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.pantallas_estado (
    maquina_id, maquina_nombre, maquina_tipo, maquina_estado,
    hora_inicio, hora_fin, usuario_nombre, en_cola, siguiente_nombre, updated_at
  )
  select
    m.id,
    m.nombre,
    m.tipo,
    m.estado,
    r.hora_inicio,
    r.hora_fin,
    u.nombre,
    (select count(*) from public.cola_espera c
       where c.maquina_id = m.id and c.estado in ('esperando', 'notificado')),
    (select cu.nombre from public.cola_espera c
       join public.usuarios cu on cu.id = c.usuario_id
       where c.maquina_id = m.id and c.estado in ('esperando', 'notificado')
       order by c.posicion asc
       limit 1),
    now()
  from public.maquinas m
  left join public.reservas r
    on r.maquina_id = m.id and r.estado = 'activa'
  left join public.usuarios u
    on u.id = r.usuario_id
  where m.id = p_maquina_id
  on conflict (maquina_id) do update set
    maquina_nombre   = excluded.maquina_nombre,
    maquina_tipo     = excluded.maquina_tipo,
    maquina_estado   = excluded.maquina_estado,
    hora_inicio      = excluded.hora_inicio,
    hora_fin         = excluded.hora_fin,
    usuario_nombre   = excluded.usuario_nombre,
    en_cola          = excluded.en_cola,
    siguiente_nombre = excluded.siguiente_nombre,
    updated_at       = now();
end;
$$;

create function public.trg_refrescar_pantalla_maquinas()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.refrescar_pantalla_estado(coalesce(new.id, old.id));
  return coalesce(new, old);
end;
$$;

create trigger after_maquinas_cambio
after insert or update on public.maquinas
for each row execute function public.trg_refrescar_pantalla_maquinas();

create function public.trg_refrescar_pantalla_reservas()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.refrescar_pantalla_estado(coalesce(new.maquina_id, old.maquina_id));
  return coalesce(new, old);
end;
$$;

create trigger after_reservas_cambio
after insert or update on public.reservas
for each row execute function public.trg_refrescar_pantalla_reservas();

create function public.trg_refrescar_pantalla_cola()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.refrescar_pantalla_estado(coalesce(new.maquina_id, old.maquina_id));
  return coalesce(new, old);
end;
$$;

create trigger after_cola_espera_cambio
after insert or update on public.cola_espera
for each row execute function public.trg_refrescar_pantalla_cola();

-- Poblar con el estado actual de las máquinas ya existentes.
insert into public.pantallas_estado (maquina_id, maquina_nombre, maquina_tipo, maquina_estado, updated_at)
select id, nombre, tipo, estado, now() from public.maquinas
on conflict (maquina_id) do nothing;

select public.refrescar_pantalla_estado(id) from public.maquinas;

-- vista_pantallas (de 0001) queda obsoleta para las TVs: no
-- reflejaba la cola y no sirve para Realtime con 'anon'. Se puede
-- dejar sin uso o borrar si nada más la consulta:
-- drop view if exists public.vista_pantallas;

-- Realtime: las TVs deben escuchar 'pantallas_estado' (anon-safe),
-- no 'reservas' ni 'cola_espera' directamente.
alter publication supabase_realtime add table public.pantallas_estado;