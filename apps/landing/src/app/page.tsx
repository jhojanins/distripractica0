export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950 px-6 text-center text-zinc-100">
      <span className="rounded-full bg-emerald-500/10 px-4 py-1 text-sm font-medium text-emerald-400">
        TurnoFit
      </span>
      <h1 className="text-3xl font-bold sm:text-4xl">
        Reserva tu máquina, sin filas ni esperas
      </h1>
      <p className="max-w-md text-zinc-400">
        Landing page de presentación del producto: escanea el QR de la
        máquina, revisa su disponibilidad y resérvala al instante.
      </p>
      <p className="text-xs text-zinc-600">apps/landing · puerto 3000</p>
    </main>
  );
}
