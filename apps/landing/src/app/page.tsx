import { ContactForm } from "../components/ContactForm";

const PASOS = [
  {
    numero: '01',
    titulo: 'Escanean el QR',
    descripcion: 'Cada máquina tiene su propio código QR pegado. Tus socios lo escanean con la cámara del celular, sin instalar nada.',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9zM12 17a4 4 0 100-8 4 4 0 000 8z"
      />
    ),
  },
  {
    numero: '02',
    titulo: 'Ven si está libre',
    descripcion: 'Al instante ven si la máquina está disponible, ocupada o fuera de servicio, y cuánta gente hay esperando.',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
  },
  {
    numero: '03',
    titulo: 'Reservan su turno',
    descripcion: 'Si está libre, la reservan por un bloque de 5 a 10 minutos. Nadie más puede tomarla mientras dure el turno.',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M5 13l4 4L19 7"
      />
    ),
  },
  {
    numero: '04',
    titulo: 'O se anotan en cola',
    descripcion: 'Si está ocupada, se suman a la lista de espera y reciben aviso apenas les toca. Sin pelear por la máquina.',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M17 20h5v-1a4 4 0 00-3-3.87M9 20H4v-1a4 4 0 013-3.87m6-1.13a4 4 0 10-4-4 4 4 0 004 4zm6 0a4 4 0 10-4-4"
      />
    ),
  },
];

const APPS = [
  {
    titulo: 'Para tus socios',
    subtitulo: 'App de reservas',
    descripcion: 'Escanean, reservan y se anotan en la cola de espera desde el celular. Van directo a la máquina que necesitan, sin dar vueltas por el salón.',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
      />
    ),
  },
  {
    titulo: 'En tu gimnasio',
    subtitulo: 'Pantallas en vivo',
    descripcion: 'TVs en el salón muestran en tiempo real qué máquina está libre, quién la está usando y cuánta cola tiene cada una. Sin instalar sensores.',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    ),
  },
  {
    titulo: 'Para tu equipo',
    subtitulo: 'Panel de administración',
    descripcion: 'Alta y baja de máquinas, generación de códigos QR imprimibles, y control total de reservas y colas activas desde un solo lugar.',
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M9 3v2m6-2v2M5 8h14M6 8v11a2 2 0 002 2h8a2 2 0 002-2V8H6z"
      />
    ),
  },
];

const BENEFICIOS = [
  {
    titulo: 'Menos quejas, más socios contentos',
    descripcion: 'Tus socios siempre saben qué máquina está libre y cuánto van a esperar. Se acaban los reclamos por "siempre está ocupada".',
    icono: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
    ),
  },
  {
    titulo: 'Datos reales de uso',
    descripcion: 'Sabés qué máquinas son las más pedidas y a qué horas se satura el gimnasio, para planificar mejor tus compras y turnos de staff.',
    icono: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M3 13.5l3-3 3 3 5-5m0 0h-3.5M14 5.5H17.5V9" />
    ),
  },
  {
    titulo: 'Cero hardware nuevo',
    descripcion: 'Nada de sensores ni instalaciones caras: imprimís un código QR por máquina y lo pegás. Eso es todo lo que hace falta.',
    icono: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M6 3h4v4H6V3zm8 0h4v4h-4V3zM6 11h4v4H6v-4zm10 0v4m0 0v4m0-4h4m-4 0h-4" />
    ),
  },
  {
    titulo: 'Vos tenés el control',
    descripcion: 'Un panel de administración para dar de alta máquinas, generar sus QR, y ver reservas y colas activas en cualquier momento.',
    icono: (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M9 3v2m6-2v2M5 8h14M6 8v11a2 2 0 002 2h8a2 2 0 002-2V8H6z" />
    ),
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-clip bg-zinc-950 text-zinc-100">
      {/* Textura de puntos, de fondo en toda la página */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-20 bg-[radial-gradient(circle,#3f3f46_1px,transparent_1px)] bg-[length:28px_28px] opacity-30"
      />

      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-sm font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/30">
              TF
            </div>
            <span className="text-lg font-extrabold tracking-tight">
              Turno<span className="text-emerald-400">Fit</span>
            </span>
          </div>
          <a
            href="#contacto"
            className="rounded-full bg-emerald-500 px-5 py-2 text-xs font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-emerald-500/30"
          >
            Contactanos
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center"
        >
          <div className="h-[36rem] w-[64rem] rounded-full bg-emerald-500/20 blur-[120px]" />
        </div>

        <div className="mx-auto max-w-3xl px-6 pb-20 pt-16 text-center sm:pb-28 sm:pt-24">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
            <span className="h-4 w-0.5 bg-emerald-400" />
            Software de gestión para gimnasios
          </span>

          <h1 className="mt-6 text-5xl font-black uppercase leading-[0.98] tracking-tight sm:text-6xl">
            Tus máquinas,
            <br />
            <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-emerald-500 bg-clip-text text-transparent">
              siempre bajo control
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base text-zinc-400 sm:text-lg">
            TurnoFit le da a tu gimnasio un sistema de reservas por QR en
            tiempo real: tus socios ven qué máquina está libre desde el
            celular, y vos controlás todo desde un panel. Sin comprar
            hardware nuevo.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#contacto"
              className="w-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 px-7 py-3.5 text-sm font-bold text-zinc-950 shadow-xl shadow-emerald-500/25 transition hover:-translate-y-0.5 hover:shadow-emerald-500/40 sm:w-auto"
            >
              Contactanos
            </a>
            <a
              href="#como-funciona"
              className="w-full rounded-full border border-zinc-800 bg-zinc-900/60 px-7 py-3.5 text-sm font-semibold text-zinc-300 backdrop-blur transition hover:border-zinc-700 hover:text-zinc-100 sm:w-auto"
            >
              Ver cómo funciona
            </a>
          </div>

          <div className="mx-auto mt-16 flex max-w-lg items-center justify-center gap-8 border-t border-zinc-900 pt-8 text-left sm:gap-12">
            {[
              ['0', 'hardware nuevo'],
              ['5–10', 'min por turno'],
              ['24/7', 'control en vivo'],
            ].map(([valor, label]) => (
              <div key={label}>
                <div className="text-2xl font-extrabold text-zinc-100">{valor}</div>
                <div className="text-[11px] text-zinc-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* El problema */}
      <section className="border-y border-zinc-900 bg-zinc-900/20">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:py-20">
          <h2 className="text-3xl font-black uppercase tracking-tight text-zinc-100 sm:text-4xl">
            Tus socios se quejan de las máquinas ocupadas,
            <br className="hidden sm:block" /> y vos no tenés cómo saberlo
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Sin un sistema de turnos, tu equipo no tiene forma de saber qué
            máquina está realmente en uso, por cuánto tiempo, ni quién está
            esperando. Eso se traduce en socios frustrados, reclamos, y una
            experiencia que no está a la altura de lo que cobrás.
          </p>
        </div>
      </section>

      {/* Cómo funciona (para los socios) */}
      <section id="como-funciona" className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
            <span className="h-4 w-0.5 bg-emerald-400" />
            Así lo viven tus socios
          </span>
          <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">Cuatro pasos, cero fricción</h2>
          <p className="mt-2 text-sm text-zinc-400">Lo que van a experimentar en tu gimnasio desde el primer día.</p>
        </div>

        <div className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div
            aria-hidden
            className="absolute left-0 right-0 top-11 hidden h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent lg:block"
          />
          {PASOS.map((paso) => (
            <div
              key={paso.numero}
              className="group relative rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 backdrop-blur transition hover:-translate-y-1 hover:border-emerald-500/40 hover:bg-zinc-900"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 transition group-hover:bg-emerald-500 group-hover:text-zinc-950">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {paso.icono}
                  </svg>
                </div>
                <span className="text-3xl font-extrabold text-zinc-800 transition group-hover:text-emerald-500/30">
                  {paso.numero}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-zinc-100">{paso.titulo}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{paso.descripcion}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Las 3 apps del sistema */}
      <section className="border-t border-zinc-900 bg-zinc-900/20">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
              <span className="h-4 w-0.5 bg-emerald-400" />
              La plataforma completa
            </span>
            <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">Todo en un solo sistema</h2>
            <p className="mt-2 text-sm text-zinc-400">Nada que instalar por tu cuenta: todo conectado en tiempo real.</p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-3">
            {APPS.map((app) => (
              <div
                key={app.titulo}
                className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:-translate-y-1 hover:border-emerald-500/40"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl transition group-hover:bg-emerald-500/20"
                />
                <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {app.icono}
                  </svg>
                </div>
                <span className="relative mt-4 block text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                  {app.subtitulo}
                </span>
                <h3 className="relative mt-1 text-lg font-bold text-zinc-100">{app.titulo}</h3>
                <p className="relative mt-2 text-xs leading-relaxed text-zinc-400">{app.descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Por qué te conviene */}
      <section className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
            <span className="h-4 w-0.5 bg-emerald-400" />
            Beneficios
          </span>
          <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">
            Lo que TurnoFit le suma a tu gimnasio
          </h2>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          {BENEFICIOS.map((b) => (
            <div
              key={b.titulo}
              className="flex gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {b.icono}
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-zinc-100">{b.titulo}</h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">{b.descripcion}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="relative overflow-hidden border-t border-zinc-900">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 flex justify-center"
        >
          <div className="h-96 w-[48rem] rounded-full bg-emerald-500/15 blur-[100px]" />
        </div>
        <div className="mx-auto max-w-xl px-6 py-20 sm:py-28">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
              <span className="h-4 w-0.5 bg-emerald-400" />
              Empecemos
            </span>
            <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">
              Llevá TurnoFit a tu gimnasio
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-zinc-400 sm:text-base">
              Contanos sobre tu gimnasio y te mostramos cómo funciona.
            </p>
          </div>

          <div className="mt-10">
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 text-xs text-zinc-500 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-emerald-400 to-emerald-600 text-[10px] font-extrabold text-zinc-950">
              TF
            </div>
            <span>TurnoFit — proyecto universitario de Sistemas Distribuidos</span>
          </div>
          <span>apps/landing · puerto 3000</span>
        </div>
      </footer>
    </main>
  );
}
