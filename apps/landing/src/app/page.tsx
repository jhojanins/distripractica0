const USUARIOS_URL = process.env.NEXT_PUBLIC_USUARIOS_URL ?? 'http://localhost:3001';

const PASOS = [
  {
    numero: '01',
    titulo: 'Escaneá el QR',
    descripcion: 'Cada máquina del gimnasio tiene su propio código QR pegado. Lo escaneás con la cámara del celular, sin instalar nada.',
  },
  {
    numero: '02',
    titulo: 'Mirá si está libre',
    descripcion: 'Al instante ves si la máquina está disponible, ocupada o fuera de servicio, y cuánta gente hay esperando.',
  },
  {
    numero: '03',
    titulo: 'Reservá tu turno',
    descripcion: 'Si está libre, la reservás por un bloque de 5 a 10 minutos. Nadie más puede tomarla mientras dure tu turno.',
  },
  {
    numero: '04',
    titulo: 'O anotate en la cola',
    descripcion: 'Si está ocupada, te sumás a la lista de espera y te avisamos apenas te toca. Sin pelear por la máquina.',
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
        strokeWidth="2"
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
        strokeWidth="2"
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
        strokeWidth="2"
        d="M9 3v2m6-2v2M5 8h14M6 8v11a2 2 0 002 2h8a2 2 0 002-2V8H6z"
      />
    ),
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Nav */}
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 text-sm font-extrabold text-zinc-950">
            TF
          </div>
          <span className="text-base font-bold">TurnoFit</span>
        </div>
        <a
          href={USUARIOS_URL}
          className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400"
        >
          Empezar
        </a>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-3xl px-6 pb-16 pt-10 text-center sm:pb-24 sm:pt-16">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
          Sistema de reservas para gimnasios
        </span>

        <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl">
          Reservá tu máquina, sin filas ni esperas
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-zinc-400">
          Escaneá el QR de cualquier máquina, mirá si está libre y reservala
          al instante. Si está ocupada, te anotás en la cola y te avisamos
          cuando te toca.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={USUARIOS_URL}
            className="w-full rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 sm:w-auto"
          >
            Reservá ahora
          </a>
          <a
            href="#como-funciona"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-6 py-3 text-sm font-semibold text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100 sm:w-auto"
          >
            Ver cómo funciona
          </a>
        </div>
      </section>

      {/* El problema */}
      <section className="border-y border-zinc-900 bg-zinc-900/30">
        <div className="mx-auto max-w-3xl px-6 py-14 text-center">
          <h2 className="text-xl font-bold text-zinc-100 sm:text-2xl">
            Las máquinas siempre están ocupadas, pero nadie sabe por cuánto
          </h2>
          <p className="mt-3 text-sm text-zinc-400">
            Sin un sistema de turnos, terminás dando vueltas por el gimnasio
            adivinando cuándo se va a desocupar la cinta o el rack de
            sentadillas. TurnoFit le da a cada máquina un estado claro y en
            tiempo real, visible desde tu celular y desde las pantallas del
            gimnasio.
          </p>
        </div>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Cómo funciona</h2>
          <p className="mt-2 text-sm text-zinc-400">Cuatro pasos, desde que entrás al gimnasio hasta que empezás tu serie.</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map((paso) => (
            <div
              key={paso.numero}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
            >
              <span className="text-2xl font-extrabold text-emerald-500/40">{paso.numero}</span>
              <h3 className="mt-2 text-base font-bold text-zinc-100">{paso.titulo}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{paso.descripcion}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Las 3 apps del sistema */}
      <section className="border-t border-zinc-900 bg-zinc-900/30">
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Un sistema, tres partes</h2>
            <p className="mt-2 text-sm text-zinc-400">Todo conectado en tiempo real: lo que reservás vos, lo ven las pantallas y lo administra el staff.</p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {APPS.map((app) => (
              <div
                key={app.titulo}
                className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {app.icono}
                  </svg>
                </div>
                <span className="mt-3 block text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                  {app.subtitulo}
                </span>
                <h3 className="mt-1 text-base font-bold text-zinc-100">{app.titulo}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{app.descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="mx-auto max-w-3xl px-6 py-16 text-center sm:py-24">
        <h2 className="text-2xl font-extrabold sm:text-3xl">Empezá a entrenar sin perder tiempo</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-zinc-400">
          Escaneá el QR de cualquier máquina del gimnasio y probá TurnoFit ahora mismo.
        </p>
        <a
          href={USUARIOS_URL}
          className="mt-6 inline-block rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
        >
          Reservá ahora
        </a>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 text-xs text-zinc-500 sm:flex-row">
          <span>TurnoFit — proyecto universitario de Sistemas Distribuidos</span>
          <span>apps/landing · puerto 3000</span>
        </div>
      </footer>
    </main>
  );
}
