export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 px-6 text-center text-neutral-100">
      <span className="rounded-full bg-amber-500/10 px-4 py-1 text-sm font-medium text-amber-400">
        TurnoFit
      </span>
      <h1 className="text-3xl font-bold sm:text-4xl">Panel de Administración</h1>
      <p className="max-w-md text-neutral-400">
        Login de admin, alta y gestión de máquinas, generación de códigos QR
        imprimibles y estadísticas básicas.
      </p>
      <p className="text-xs text-neutral-600">apps/admin · puerto 3003</p>
    </main>
  );
}
