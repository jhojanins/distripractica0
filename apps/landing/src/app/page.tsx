const USUARIOS_URL = process.env.NEXT_PUBLIC_USUARIOS_URL ?? 'http://localhost:3001';

const PASOS = [
  {
    numero: '01',
    titulo: 'Escaneá el QR',
    descripcion: 'Cada máquina del gimnasio tiene su propio código QR pegado. Lo escaneás con la cámara del celular, sin instalar nada.',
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
    titulo: 'Mirá si está libre',
    descripcion: 'Al instante ves si la máquina está disponible, ocupada o fuera de servicio, y cuánta gente hay esperando.',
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
    titulo: 'Reservá tu turno',
    descripcion: 'Si está libre, la reservás por un bloque de 5 a 10 minutos. Nadie más puede tomarla mientras dure tu turno.',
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
    titulo: 'O anotate en la cola',
    descripcion: 'Si está ocupada, te sumás a la lista de espera y te avisamos apenas te toca. Sin pelear por la máquina.',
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
    titulo: 'Para vos',
    subtitulo: 'App de usuarios',
    descripcion: 'Escaneá, reservá y sumate a la cola de espera desde tu celular. Vas directo a la máquina que necesitás, sin dar vueltas.',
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
    titulo: 'En el gimnasio',
    subtitulo: 'Pantallas en vivo',
    descripcion: 'TVs en el salón muestran en tiempo real qué máquina está libre, quién la está usando y cuánta cola tiene cada una.',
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
    titulo: 'Para el staff',
    subtitulo: 'Panel de administración',
    descripcion: 'Alta y baja de máquinas, generación de códigos QR imprimibles, y control de reservas y colas activas en un solo lugar.',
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
            href={USUARIOS_URL}
            className="rounded-full bg-emerald-500 px-5 py-2 text-xs font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-emerald-500/30"
          >
            Empezar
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
            Sistema de reservas para gimnasios
          </span>

          <h1 className="mt-6 text-6xl font-black uppercase leading-[0.95] tracking-tight sm:text-7xl">
            Reservá tu
            <br />
            máquina,
            <br />
            <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-emerald-500 bg-clip-text text-transparent">
              sin filas
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-base text-zinc-400 sm:text-lg">
            Escaneá el QR de cualquier máquina, mirá si está libre y reservala
            al instante. Si está ocupada, te anotás en la cola y te avisamos
            cuando te toca.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={USUARIOS_URL}
              className="w-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 px-7 py-3.5 text-sm font-bold text-zinc-950 shadow-xl shadow-emerald-500/25 transition hover:-translate-y-0.5 hover:shadow-emerald-500/40 sm:w-auto"
            >
              Reservá ahora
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
              ['4', 'apps conectadas'],
              ['5–10', 'min por turno'],
              ['24/7', 'estado en vivo'],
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
            Las máquinas siempre están ocupadas,
            <br className="hidden sm:block" /> pero nadie sabe por cuánto
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Sin un sistema de turnos, terminás dando vueltas por el gimnasio
            adivinando cuándo se va a desocupar la cinta o el rack de
            sentadillas. TurnoFit le da a cada máquina un estado claro y en
            tiempo real, visible desde tu celular y desde las pantallas del
            gimnasio.
          </p>
        </div>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
            <span className="h-4 w-0.5 bg-emerald-400" />
            Cómo funciona
          </span>
          <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">Cuatro pasos y listo</h2>
          <p className="mt-2 text-sm text-zinc-400">Desde que entrás al gimnasio hasta que empezás tu serie.</p>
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
              La plataforma
            </span>
            <h2 className="mt-3 text-4xl font-black uppercase tracking-tight sm:text-5xl">Un sistema, tres partes</h2>
            <p className="mt-2 text-sm text-zinc-400">Todo conectado en tiempo real: lo que reservás vos, lo ven las pantallas y lo administra el staff.</p>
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

      {/* CTA final */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 flex justify-center"
        >
          <div className="h-96 w-[48rem] rounded-full bg-emerald-500/15 blur-[100px]" />
        </div>
        <div className="mx-auto max-w-3xl px-6 py-20 text-center sm:py-28">
          <h2 className="text-4xl font-black uppercase tracking-tight sm:text-5xl">Empezá a entrenar sin perder tiempo</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-zinc-400 sm:text-base">
            Escaneá el QR de cualquier máquina del gimnasio y probá TurnoFit ahora mismo.
          </p>
          <a
            href={USUARIOS_URL}
            className="mt-7 inline-block rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 px-8 py-3.5 text-sm font-bold text-zinc-950 shadow-xl shadow-emerald-500/25 transition hover:-translate-y-0.5 hover:shadow-emerald-500/40"
          >
            Reservá ahora
          </a>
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
