export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 px-6 text-center text-neutral-100">
      <span className="rounded-full bg-sky-500/10 px-4 py-1 text-sm font-medium text-sky-400">
        TurnoFit
      </span>
      <h1 className="text-3xl font-bold sm:text-4xl">App de Pantallas</h1>
      <p className="max-w-md text-neutral-400">
        Vista pública de solo lectura para TVs: estado de máquinas en tiempo
        real y reproductor de música.
      </p>
      <p className="text-xs text-neutral-600">apps/pantallas · puerto 3002</p>
    </main>
  );
}
