-- Datos de ejemplo para desarrollo local (supabase db reset lo ejecuta automáticamente).
-- Solo máquinas: usuarios/reservas/cola_espera dependen de auth.users, que se
-- crea vía Supabase Auth (signup), no desde este seed.

insert into public.maquinas (nombre, tipo, qr_code, tiempo_max_uso_minutos, estado)
values
  ('Press de banca 1', 'fuerza', 'MAQ-PRESS-BANCA-1', 10, 'libre'),
  ('Cinta de correr 1', 'cardio', 'MAQ-CINTA-1', 10, 'libre'),
  ('Cinta de correr 2', 'cardio', 'MAQ-CINTA-2', 10, 'libre'),
  ('Prensa de piernas', 'fuerza', 'MAQ-PRENSA-PIERNAS', 8, 'libre'),
  ('Elíptica 1', 'cardio', 'MAQ-ELIPTICA-1', 10, 'libre'),
  ('Remo 1', 'fuerza', 'MAQ-REMO-1', 5, 'libre');
