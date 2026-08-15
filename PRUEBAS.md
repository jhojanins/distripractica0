# Guía de pruebas manuales — TurnoFit

Checklist para probar las 4 apps a mano, contra el Supabase real del equipo.
Marcá cada casillero a medida que probás. Donde dice "resultado esperado",
si no pasa eso, es un bug — anotalo.

---

## 0. Antes de empezar

- [ ] `npm install` en la raíz del repo (una sola vez).
- [ ] Cada carpeta en `apps/` tiene su `.env.local` con las credenciales reales
      de Supabase (copiá `.env.example` de cada app si te falta alguno).
- [ ] Tenés Node instalado y estás en la rama `jhojan` o `dev` (ahí está todo lo último).

### Arrancar las 4 apps a la vez

Abrí 4 terminales (o 4 pestañas) en la raíz del repo y corré una en cada una:

```bash
npm run dev:landing     # http://localhost:3000
npm run dev:usuarios    # http://localhost:3001
npm run dev:pantallas   # http://localhost:3002
npm run dev:admin       # http://localhost:3003
```

Dejalas corriendo todo el tiempo que dure la prueba — así podés tener
**pantallas y usuarios abiertas en pestañas separadas al mismo tiempo**,
que es donde se ve la magia del tiempo real.

---

## 1. Paso 0: asegurate de tener un admin

Sin esto no vas a poder entrar al panel de `apps/admin`.

- [ ] Entrá a `apps/usuarios` (http://localhost:3001) y registrate con tu
      email real (botón de perfil arriba a la derecha → "Regístrate aquí").
- [ ] Si el proyecto pide confirmar el email, revisá tu correo y confirmá
      antes de seguir.
- [ ] Alguien con acceso al **SQL Editor** de Supabase corre esto una vez
      (cambiando el email por el tuyo):

  ```sql
  alter table public.usuarios disable trigger before_usuarios_update_rol;
  update public.usuarios set rol = 'admin' where email = 'tu-email@ejemplo.com';
  alter table public.usuarios enable trigger before_usuarios_update_rol;
  ```

- [ ] Confirmá que quedaste admin (opcional, si tenés acceso a Supabase):
      `select nombre, rol from usuarios;` → tu fila debe decir `rol = 'admin'`.

> Nota: al momento de escribir esto, la cuenta `jhojanrivera61@gmail.com`
> todavía figura como `usuario`, no `admin`. Si es la tuya, hacé este paso
> antes de seguir con la sección de Admin.

---

## 2. `apps/admin` — Panel de administración (localhost:3003)

### Login
- [ ] Entrar a `/login` con un email que no existe → mensaje de error claro,
      no un crash.
- [ ] Entrar con tu cuenta (ya promovida a admin) → te lleva al panel (`/`).
- [ ] Cerrar sesión (botón arriba a la derecha) → te manda de vuelta a `/login`.
- [ ] Entrar con una cuenta que **no** es admin → en vez del panel, ves el
      mensaje "Sin permisos de administrador" (no un error feo, no un blanco).
- [ ] Estando deslogueado, entrar directo a `localhost:3003/maquinas` a mano
      en la barra de direcciones → te redirige solo a `/login`.

### CRUD de máquinas (`/maquinas`)
- [ ] La lista muestra las máquinas reales (ahora mismo hay 7: Bicicleta
      Estática, Cinta de Correr Pro, Máquina de Poleas Cruzadas, Pera de
      Velocidad, Prensa de Piernas 45°, Rack de Sentadillas, Saco Pesado
      Tradicional).
- [ ] "+ Nueva máquina" → crear una de prueba (ej. "Máquina Test", tipo
      "Prueba", 8 minutos) → aparece en la lista, estado "Libre".
- [ ] Click en "Editar" de esa máquina → cambiar el nombre → guardar → se
      actualiza en la lista.
- [ ] En esa misma edición, tildar "Marcar como fuera de servicio" →
      guardar → el badge de estado cambia a "Fuera de servicio" (rojo).
- [ ] Destildarlo → vuelve a "Libre".
- [ ] "Eliminar" la máquina de prueba → pide confirmación → al confirmar,
      desaparece de la lista.
- [ ] Intentar crear una máquina sin nombre o sin tipo → no te deja
      (el navegador marca el campo obligatorio).

### Códigos QR (`/maquinas/[id]/qr`)
- [ ] Click en "QR" de cualquier máquina → se ve un código QR generado.
- [ ] "Descargar PNG" → se descarga un archivo de imagen con el QR.
- [ ] "Imprimir" → abre el diálogo de impresión del navegador, y en la
      vista previa **no** se ve el header de navegación ni los botones,
      solo el QR y el nombre de la máquina.
- [ ] Escaneá ese QR con el celular (o con `apps/usuarios`, ver sección 3)
      → te tiene que llevar a esa máquina específica.

### Reservas y cola (`/reservas`)
- [ ] Si no hay reservas activas, dice "No hay reservas activas ahora mismo".
- [ ] Hacé una reserva desde `apps/usuarios` (sección 3) y volvé a esta
      pantalla → la reserva aparece acá con máquina, usuario, hora de inicio
      y fin.
- [ ] "Cancelar" esa reserva → pide confirmación → al confirmar, desaparece
      de la lista y la máquina vuelve a "Libre" (verificable en `/maquinas`).
- [ ] Botón "Liberar reservas vencidas" → no rompe nada aunque no haya
      ninguna vencida (puede decir 0 liberadas o simplemente no cambiar nada).
- [ ] Con alguien en cola de espera (sección 3), esta pantalla muestra esa
      persona en "Cola de espera" con su posición.
- [ ] "Quitar" a alguien de la cola → confirmación → desaparece de la lista.

---

## 3. `apps/usuarios` — App de usuarios (localhost:3001)

### Cuenta
- [ ] Registrarte con un email real y contraseña de al menos 6 caracteres.
- [ ] Si pide confirmar el email, confirmalo y volvé a iniciar sesión.
- [ ] Iniciar sesión con la contraseña equivocada → mensaje de error, no
      un crash silencioso.
- [ ] Una vez logueado, el ícono de perfil (arriba a la derecha) cambia y
      muestra tu nombre real.
- [ ] Click en tu nombre → cierra sesión → vuelve a mostrar el ícono de login.

### Estado de máquinas (tab "Estado")
- [ ] Se ven las máquinas reales, no datos inventados.
- [ ] Los filtros por tipo (Cardio, Fuerza, etc.) funcionan.
- [ ] Una máquina "Libre" tiene botón "Reservar ahora".
- [ ] Una máquina "Ocupada" tiene botón "Añadirse a cola" con el número de
      gente esperando.
- [ ] "Fuera de servicio" no tiene ningún botón de acción.

### Escanear QR (botón verde central de la barra inferior)
- [ ] Se abre la cámara y pide permiso (en HTTPS o localhost).
- [ ] Si no tenés un QR impreso a mano: usá los botones "Simular lect." —
      ahora muestran los códigos **reales** de tus máquinas cargadas, no
      inventados.
- [ ] Al simular/escanear un código real, te lleva directo al formulario de
      reserva con esa máquina cargada.

### Reservar (tab "Reserva")
- [ ] Sin estar logueado, intentar reservar → te pide iniciar sesión (no
      te deja mandar el formulario en silencio).
- [ ] Ya logueado: los botones de duración solo muestran opciones que
      respetan el tope real de esa máquina (ej. en "Pera de Velocidad",
      con tope de 5 min, no debería ofrecerte 10 ni 15).
- [ ] Confirmar una reserva en una máquina libre → pantalla de éxito.
- [ ] Volvé al tab "Estado": esa máquina ahora figura "Ocupada" con tu
      nombre.
- [ ] Intentar reservar la misma máquina otra vez (con otra cuenta o en
      otra pestaña) → error claro tipo "ya tiene una reserva activa", no
      un crash.

### Cola de espera (tab "Lista de Espera")
- [ ] Con una máquina ocupada (por vos mismo con otra cuenta, o por otra
      persona), "Unirme a Cola" → modal con info de quién la usa y tiempo
      estimado → confirmar.
- [ ] Arriba aparece "Tus Turnos en Cola" con tu posición.
- [ ] Intentar unirte de nuevo a la cola de la misma máquina → ahora dice
      "Ya estás anotado" en vez de dejarte anotar dos veces.
- [ ] Cuando la máquina se libera (la reserva original se cancela o
      termina), tu turno pasa a mostrar "¡Te toca!" en vez del tiempo
      estimado.

---

## 4. `apps/pantallas` — Vista para TVs (localhost:3002)

Esta es la que se prueba **en paralelo** con otra pestaña haciendo cosas en
`apps/usuarios` o `apps/admin` — no hace falta login acá, es de solo lectura.

- [ ] Al abrir, muestra "Sincronizando..." un instante y después las
      tarjetas de todas las máquinas.
- [ ] Arriba a la derecha dice "Realtime Conectado" con el punto verde
      animado.
- [ ] Cada tarjeta muestra el estado (Libre = verde, Ocupada = rojo, Fuera
      de servicio = gris) y, si está ocupada, quién la está usando.
- [ ] **Prueba clave**: con esta pantalla abierta, andá a `apps/usuarios`
      en otra pestaña y reservá una máquina que estaba libre → **sin
      recargar la pantalla de TV**, la tarjeta cambia sola a "Ocupada" con
      tu nombre, en un par de segundos.
- [ ] Mismo test cancelando la reserva desde `apps/admin` → la tarjeta
      vuelve sola a "Libre".
- [ ] Si alguien se anota en la cola de una máquina ocupada, el círculo
      con el número (+1, +2...) aparece solo en la tarjeta correspondiente.

---

## 5. `apps/landing` — Página de presentación (localhost:3000)

- [ ] Carga el hero, la sección "El problema", "Cómo funciona" (4 pasos) y
      "Un sistema, tres partes".
- [ ] Los botones "Empezar" y "Reservá ahora" te llevan a `apps/usuarios`
      (localhost:3001).
- [ ] "Ver cómo funciona" te baja directo a esa sección de la misma página.
- [ ] Se ve bien en el celular (angosto) y en desktop.

---

## 6. Prueba integrada de punta a punta

La prueba que realmente confirma que el sistema funciona como un todo.
Necesitás 2 cuentas de usuario distintas (podés usar dos navegadores, o uno
normal + uno en incógnito) y `apps/pantallas` abierta en una tercera pestaña.

1. [ ] **Usuario A** escanea/reserva una máquina libre por 5 minutos.
2. [ ] `apps/pantallas` la muestra "Ocupada" con el nombre de A, sin recargar.
3. [ ] `apps/admin` → `/reservas` muestra esa reserva activa.
4. [ ] **Usuario B** intenta reservar esa misma máquina → falla con mensaje
       claro. B se anota en la cola en su lugar.
5. [ ] `apps/pantallas` muestra el "+1" de cola en esa máquina.
6. [ ] Desde `apps/admin`, cancelás la reserva de A (o esperás a que
       venza y usás "Liberar reservas vencidas").
7. [ ] La máquina vuelve a "Libre" en `apps/pantallas`, y **B** ve en su
       propia pestaña de `apps/usuarios` que su turno pasó a "¡Te toca!".

Si los 7 pasos funcionan sin recargar manualmente ninguna pantalla, el
sistema está andando de punta a punta.

---

## 7. Esto ya lo sabemos — no son bugs nuevos

Si te encontrás con esto, no hace falta reportarlo, ya está anotado:

- `QRScannerModal` tira un warning de React en consola (`set-state-in-effect`)
  y un warning de dependencias del `useEffect`. No rompe nada, quedó
  pendiente de refactor.
- Si alguien borra una reserva o un turno de cola **directamente desde el
  dashboard de Supabase** (no desde la app), la pantalla de TV puede quedar
  desincronizada — los triggers solo reaccionan a inserts/updates hechos
  por la app, no a deletes manuales. Si pasa, avisale a Kevin.
- El signup rechaza emails con dominios raros (ej. `.dev`) — es una
  validación de Supabase Auth del proyecto, no un bug nuestro. Usá un email
  normal (gmail, hotmail, etc.) para probar.
- Si "Confirmar email" está activado en el proyecto, una cuenta recién
  registrada no puede loguearse hasta confirmar el correo. Es esperado.

---

## 8. Si algo falla de verdad

- **Error "Missing NEXT_PUBLIC_SUPABASE_URL"**: te falta el `.env.local`
  en esa carpeta de `apps/`. Copiá el `.env.example` de esa misma carpeta.
- **Pantalla en blanco / redirige siempre a `/login` en admin**: revisá que
  tu cuenta tenga `rol = 'admin'` en la tabla `usuarios` (sección 1).
- **"No tenés permiso para cambiar tu propio rol"**: te salió el trigger de
  seguridad de Kevin. No lo puede saltar nadie salvo desde el SQL Editor
  con el trigger desactivado (ver sección 1).
- **Los cambios no se ven en tiempo real en `apps/pantallas`**: revisá la
  consola del navegador — si no dice "Realtime Conectado", puede ser que
  el `.env.local` tenga mal la URL (no debe terminar en `/rest/v1/`).
