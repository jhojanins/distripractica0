# TurnoFit — App de Usuarios (TPS) 📱

> **Aviso Importante / Notas de Desarrollo**:
> 
> 1. **Datos de prueba (Mock Data)**: Actualmente la app funciona con datos de prueba locales basados en la estructura de la base de datos (`supabase/migrations/0001_init.sql`). Aún no está conectada al backend real (labor del encargado Persona 4). La integración con la base de datos real se realiza fácilmente reemplazando la importación de `INITIAL_MAQUINAS` por consultas/suscripciones de Supabase (`supabase.from('maquinas').select()`).
> 2. **Lógica de Lectura por Código QR Obligatoria**: La cámara del celular lee el código QR de la máquina física. Es **estrictamente obligatorio** que dicho código QR contenga o transmita el **ID o código único de la máquina** (ej. `MAQ-PRESS-BANCA-1` o su UUID). Al escanear, la app captura automáticamente este valor y selecciona la máquina en el formulario sin requerir que el usuario la elija manualmente mediante botones. *(Para facilitar pruebas sin un código QR físico a la mano, la pantalla del visor incluye botones de simulación directa)*.
> 3. **Pantallas de Login y Registro**: Las vistas de inicio de sesión y registro ya están totalmente construidas (`AuthModal.tsx`), pero se mantienen secundarias/desactivadas por ahora accesibles desde el icono de perfil superior, ya que no se consideró necesario bloquear el acceso al inicio. En caso de requerirse como pantalla principal en el futuro, basta con cambiar el flujo inicial en `app/page.tsx` para solicitar autenticación antes de acceder.
> 4. **Naturaleza de la Aplicación**: Esta es una **Aplicación Web Progresiva (PWA)**. No requiere publicarse ni descargarse desde tiendas como Google Play Store. Funciona desplegada en un servidor (o servidor local/Vercel) y cualquier cliente puede añadirla a la pantalla de inicio de su teléfono Samsung/Android/iOS para usarla como una aplicación nativa.

---

## ⚡ ¿Cómo funciona la App en el Celular?

1. **Aplicación Web Progresiva (PWA)**:
   - Diseñada para comportarse e instalarse como una app nativa, a pantalla completa, sin barra del navegador, con icono en la pantalla de inicio y tema oscuro (`#09090b`).
2. **Escáner de Cámara QR Real**:
   - Al presionar el botón central verde grande (**QR**), la app **activa directamente la cámara trasera de tu celular**, solicita permisos de vídeo e intenta leer el código QR de la máquina.
   - Extrae el ID del QR y redirige automáticamente al formulario de reserva con la máquina detectada y el selector de tiempo (5 a 15 min).

---

## 📱 Pasos para Instalar la App en tu Celular (Samsung / Android)

Para que Android y el navegador de tu teléfono te permitan **Activar la Cámara** e **Instalar la App**, se requiere estar en la misma red Wi-Fi o usar un túnel seguro.

### Opción A: Usando la Red Wi-Fi (Misma red que la computadora)

1. En tu computadora (Linux), ejecuta el servidor exponiéndolo a la red:
   ```bash
   npx next dev apps/usuarios -h 0.0.0.0 -p 3001
   ```
2. Tu IP local actual es: `192.168.100.40`.
3. Desde tu celular Samsung/Android abre Chrome o Samsung Internet e ingresa a:
   ```text
   http://192.168.100.40:3001
   ```
4. **Instalar en la pantalla de inicio:**
   - **En Chrome:** Toca los 3 puntos arriba a la derecha (`⋮`) ➔ Selecciona **"Añadir a la pantalla de inicio"** o **"Instalar aplicación"**.
   - **En Samsung Internet:** Toca las tres líneas abajo a la derecha (`≡`) ➔ **"Añadir página a"** ➔ **"Pantalla de inicio"**.

---

### Opción B: Usando `ngrok` (Para probar la CÁMARA REAL en cualquier lugar)

Por políticas de seguridad de Android/iOS, los navegadores **exigen HTTPS** para dar acceso al lente de la cámara cuando no estás en `localhost`.

1. En tu terminal de la computadora, ejecuta:
   ```bash
   npx ngrok http 3001
   ```
2. Te generará un enlace seguro como `https://xxxx.ngrok-free.app`.
3. Abre ese enlace en tu celular. Al tocar el botón central de QR, el celular pedirá permiso para encender la cámara y leer códigos QR reales.
