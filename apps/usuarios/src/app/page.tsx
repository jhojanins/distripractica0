export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 px-6 text-center text-neutral-100">
      <span className="rounded-full bg-emerald-500/10 px-4 py-1 text-sm font-medium text-emerald-400">
        TurnoFit
      </span>
      <h1 className="text-3xl font-bold sm:text-4xl">App de Usuarios</h1>
      <p className="max-w-md text-neutral-400">
        Login, escaneo de códigos QR, reservas de máquinas y lista de espera.
      </p>
      <p className="text-xs text-neutral-600">apps/usuarios · puerto 3001</p>
    </main>
  );
}
