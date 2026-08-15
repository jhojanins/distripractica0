# TurnoFit

MVP para el curso de Sistemas Distribuidos. TurnoFit resuelve el problema de
las máquinas de gimnasio siempre ocupadas sin control: cada máquina tiene un
código QR único que, al escanearse, permite ver si está libre u ocupada,
reservarla por un bloque de 5 a 10 minutos, o unirse a una lista de espera.
Pantallas (TVs) del gimnasio muestran en tiempo real el estado de todas las
máquinas y reproducen música. Un panel de administración gestiona el alta de
máquinas y la generación de sus códigos QR.

## Stack

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS, una app por
  frente de trabajo.
- **Backend / base de datos / auth / tiempo real:** Supabase (PostgreSQL).
- **QR:** librería [`qrcode`](https://www.npmjs.com/package/qrcode) (npm).
- **Seguridad:** Row Level Security (RLS) en Supabase con roles
  diferenciados (`admin` / `usuario`) vía Supabase Auth.

## Arquitectura

TurnoFit es un sistema distribuido con **4 frontends independientes que
comparten un mismo backend** (patrón BaaS, *Backend as a Service*): no hay un
servidor propio en medio. Cada app de Next.js habla directamente con el
mismo proyecto de Supabase, que hace de base de datos, autenticación y capa
de tiempo real a la vez.

```
                        ┌──────────────────────────┐
                        │        Supabase           │
                        │  (un solo proyecto, compartido por las 4 apps)
                        │                            │
                        │  Postgres  ── tablas: usuarios, maquinas,
                        │             reservas, cola_espera
                        │             + vista_pantallas (solo lectura)
                        │  Auth      ── login / roles admin·usuario
                        │  Realtime  ── cambios en maquinas/reservas
                        │             se emiten por websocket al instante
                        │  RLS       ── controla, fila por fila, quién
                        │             puede leer/escribir qué
                        └────────────┬───────────────┘
              anon key / RLS         │        service role key (solo server)
      ┌───────────────┬──────────────┼──────────────────┐
      │                │              │                  │
┌───────────┐   ┌─────────────┐  ┌──────────┐      ┌───────────┐
│ usuarios   │   │ pantallas    │  │ admin     │      │ landing    │
│ :3001      │   │ :3002        │  │ :3003     │      │ :3000      │
│ login,     │   │ vista        │  │ CRUD      │      │ presenta-  │
│ escaneo QR,│   │ pública      │  │ máquinas, │      │ ción del   │
│ reservas,  │   │ tiempo real, │  │ genera QR,│      │ producto,  │
│ cola de    │   │ solo lectura │  │ estadís-  │      │ sin datos  │
│ espera     │   │              │  │ ticas     │      │            │
└───────────┘   └─────────────┘  └──────────┘      └───────────┘
```

Puntos clave para entender el diseño:

- **No hay lógica de negocio en un servidor intermedio propio.** Las reglas
  que importan por seguridad (quién puede ver/editar qué fila) viven como
  **políticas RLS dentro de Postgres** (ver
  [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)),
  no en el código de cada app. Así, aunque las 4 apps las escriban personas
  distintas con estilos distintos, la seguridad de los datos no depende de
  que cada frontend "se porte bien": la base de datos la hace cumplir igual.
- **`packages/shared` es el contrato entre apps.** Todas usan el mismo
  cliente de Supabase y los mismos tipos TypeScript (`Usuario`, `Maquina`,
  `Reserva`, `ColaEspera`), generados a partir del esquema SQL. Si el
  esquema cambia, se actualiza una sola vez ahí y las 4 apps quedan
  tipadas correctamente.
- **Tiempo real sin backend propio:** cuando `apps/usuarios` inserta una
  reserva o `apps/admin` cambia el estado de una máquina, Supabase Realtime
  emite el cambio por websocket a quien esté suscrito a esa tabla —
  típicamente `apps/pantallas`, que solo escucha y renderiza, sin lógica de
  negocio propia.
- **Dos niveles de acceso:** las apps de cara al usuario (`usuarios`,
  `pantallas`, `landing`) usan la *anon key* (pública, siempre sujeta a RLS).
  Solo `apps/admin`, y solo en código de servidor, puede usar la *service
  role key* (que ignora RLS) para tareas administrativas — nunca se expone
  al navegador.

## Estructura del monorepo

Es un **monorepo con npm workspaces**: un solo `npm install` en la raíz
instala las dependencias de las 4 apps y del paquete compartido, pero cada
quien trabaja y corre su propia carpeta de forma independiente.

```
turnofit/
├── apps/
│   ├── usuarios/     → App de usuarios (TPS): login, escaneo de QR, reservas, lista de espera.
│   ├── pantallas/     → App de pantallas: vista pública de solo lectura en tiempo real para TVs
│   │                    (estado de máquinas + reproductor de música).
│   ├── admin/         → Panel de administración (MIS): login admin, CRUD de máquinas,
│   │                    generación de QR imprimibles, estadísticas básicas.
│   └── landing/       → Landing page de presentación del producto.
├── packages/
│   └── shared/        → Cliente Supabase (browser + admin/server) y tipos TypeScript
│                         compartidos (usuarios, maquinas, reservas, cola_espera).
├── supabase/
│   ├── migrations/     → SQL versionado: tablas + políticas RLS.
│   └── seed.sql         → Datos de ejemplo para desarrollo local.
├── .env.example         → Único archivo de variables de entorno (copiar a .env.local en la raíz).
└── package.json          → Workspaces raíz + `npm run dev` levanta las 4 apps a la vez.
```

Cada integrante trabaja **solo dentro de su carpeta en `apps/`**, así que no
debería haber conflictos de merge entre personas. `packages/shared` y
`supabase/migrations` son las únicas carpetas compartidas entre todos: si
necesitas tocarlas, avisa al equipo antes de mergear.

### Quién trabaja en qué

| Carpeta | Responsable | Qué incluye |
|---|---|---|
| `apps/usuarios` | Persona 1 | Login, escaneo de QR, reservas, lista de espera |
| `apps/pantallas` | Persona 2 | Vista pública en tiempo real para TVs + reproductor de música |
| `apps/admin` | Persona 3 | Login admin, CRUD de máquinas, generación de QR, estadísticas |
| `apps/landing` | Persona 4 | Landing page del producto |

## Flujo de trabajo en equipo (Git)

Usamos 3 tipos de rama:

- **`main`** — rama estable. Siempre debe poder clonarse y correr sin
  errores. Solo recibe merges desde `dev` cuando algo ya se probó.
- **`dev`** — rama de integración. Aquí se juntan los avances de las 4
  personas antes de pasar a `main`. Es la rama "de trabajo" del equipo.
- **Una rama personal por integrante** (ej. `jhojan`), creada desde `dev`.
  Cada quien commitea y pushea a su propia rama sin miedo a pisar el
  trabajo de los demás.

```
main   ← se actualiza solo desde dev, cuando el equipo confirma que anda bien
  ↑
dev    ← rama de integración compartida
  ↑
jhojan, <rama-persona-2>, <rama-persona-3>, <rama-persona-4>  ← ramas de trabajo diario
```

Flujo sugerido para cada cambio:

```bash
git checkout dev
git pull
git checkout -b jhojan        # o `git checkout jhojan` si ya existe
# ... trabajás normalmente dentro de tu carpeta en apps/<tu-app> ...
git add .
git commit -m "usuarios: agrega pantalla de login"
git push -u origin jhojan
```

Cuando tu parte esté lista, abrís un Pull Request de `jhojan` → `dev` en
GitHub (no directo a `main`) para que el resto del equipo pueda revisar
antes de integrar. Como cada quien trabaja solo dentro de su carpeta en
`apps/`, los conflictos de merge deberían ser raros; si tocás
`packages/shared` o `supabase/migrations` (carpetas compartidas), avisá
antes en el grupo.

## Modelo de datos (Supabase / PostgreSQL)

Definido en [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql):

- **usuarios** `(id, nombre, email, rol)` — extiende `auth.users` de Supabase Auth 1 a 1. `rol` es `admin` o `usuario`.
- **maquinas** `(id, nombre, tipo, qr_code, tiempo_max_uso_minutos, estado)` — `estado` es `libre` / `ocupada` / `fuera_de_servicio`.
- **reservas** `(id, usuario_id, maquina_id, hora_inicio, hora_fin, estado)` — `estado` es `activa` / `completada` / `cancelada`.
- **cola_espera** `(id, usuario_id, maquina_id, posicion, fecha)`.
- **vista_pantallas** (vista) — lo que puede leer la app de pantallas: estado de máquinas y reserva activa, con el nombre de quien reservó pero **sin su email**.

### Row Level Security (resumen)

- `usuarios`: cada quien lee/edita solo su propia fila (admins ven todas).
- `maquinas`: lectura pública (para poder mostrar estado sin login); solo `admin` puede crear/editar/eliminar.
- `reservas` y `cola_espera`: cada usuario ve/crea/edita solo lo suyo; admins ven todo.
- `vista_pantallas`: de solo lectura, expone estado de máquinas + nombre de quien reservó, nunca el email ni otros datos sensibles.

Las políticas completas están comentadas en el propio archivo SQL.

## Cómo levantar tu parte localmente

### 1. Clona el repo e instala dependencias (una sola vez, desde la raíz)

```bash
git clone <url-del-repo> turnofit
cd turnofit
npm install
```

Esto instala las dependencias de las 4 apps y de `packages/shared` de una
vez (workspaces de npm).

### 2. Configura tu proyecto de Supabase

Pídele al equipo la URL y las keys del proyecto de Supabase compartido (o
crea uno propio en [supabase.com](https://supabase.com) para desarrollar en
paralelo) y aplica las migraciones:

```bash
npx supabase login
npx supabase link --project-ref <tu-project-ref>
npx supabase db push        # aplica supabase/migrations/*.sql
```

Para desarrollo 100% local con Docker en vez de un proyecto en la nube,
puedes usar `npx supabase start` (usa `supabase/migrations` y
`supabase/seed.sql` automáticamente).

### 3. Variables de entorno: un solo archivo para las 4 apps

No hay un `.env.local` por carpeta: hay **uno solo, en la raíz del repo**.
Cada `next.config.ts` (vía `dotenv-cli` en los scripts `dev`/`build`/`start`
de cada app) lo carga automáticamente, así que no hay nada que duplicar
manualmente.

```bash
cp .env.example .env.local   # en la raíz del repo
```

Y completa los valores con los de tu proyecto Supabase (Project Settings >
API):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (solo la usa `apps/admin`, en servidor)
- `NEXT_PUBLIC_USUARIOS_URL` (opcional; por defecto `http://localhost:3001`)

### 4. Corre todo con un solo comando

```bash
npm run dev
```

Esto levanta **las 4 apps a la vez** (con [`concurrently`](https://www.npmjs.com/package/concurrently), salida
coloreada y etiquetada por app):

- `apps/landing` → http://localhost:3000
- `apps/usuarios` → http://localhost:3001
- `apps/pantallas` → http://localhost:3002
- `apps/admin` → http://localhost:3003

Si solo querés correr una app (por ejemplo mientras trabajás únicamente en
la tuya), también podés hacerlo por separado:

```bash
npm run dev:usuarios     # o dev:pantallas / dev:admin / dev:landing
```

Cada app corre en un puerto fijo distinto para que las 4 puedan levantarse
al mismo tiempo sin chocar.

## `packages/shared`

Paquete interno (`@turnofit/shared`) con:

- `supabase` — cliente de Supabase para browser/cliente y server components (usa la anon key, respeta RLS).
- `createSupabaseAdminClient()` — cliente con la service role key, solo para código de servidor en `apps/admin` (ignora RLS).
- Tipos TypeScript: `Usuario`, `Maquina`, `Reserva`, `ColaEspera`, `VistaPantallas` y sus variantes `Insert`/`Update`, más el tipo `Database` para tipar el cliente de Supabase.

Se importa igual desde cualquier app:

```ts
import { supabase } from "@turnofit/shared";
import type { Maquina } from "@turnofit/shared";
```

No requiere build: cada app de Next.js lo transpila directamente gracias a
`transpilePackages` en su `next.config.ts`.

## Estado del proyecto

Las 4 apps están conectadas al Supabase real y funcionando de punta a
punta: login y reservas en `apps/usuarios`, estado en vivo por Realtime en
`apps/pantallas`, login + CRUD de máquinas + generación de QR + panel de
reservas/cola en `apps/admin`, y la landing de presentación en
`apps/landing`. La guía [`PRUEBAS.md`](PRUEBAS.md) tiene el checklist para
probar todo el flujo a mano.
