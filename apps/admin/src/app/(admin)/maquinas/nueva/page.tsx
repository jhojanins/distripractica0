import Link from "next/link";
import { crearMaquina } from "../actions";

export default async function NuevaMaquinaPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <Link
          href="/maquinas"
          className="inline-flex items-center gap-1 text-sm text-zinc-400 transition hover:text-zinc-100"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Máquinas
        </Link>
        <h1 className="mt-2 text-3xl font-black uppercase tracking-tight">Nueva máquina</h1>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-400">{error}</p>
      )}

      <form
        action={crearMaquina}
        className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6"
      >
        <div className="space-y-1.5">
          <label htmlFor="nombre" className="text-xs font-semibold text-zinc-400">
            Nombre
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            required
            placeholder="Cinta de correr 3"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tipo" className="text-xs font-semibold text-zinc-400">
            Tipo
          </label>
          <input
            id="tipo"
            name="tipo"
            type="text"
            required
            placeholder="Cardio, Fuerza, Boxeo..."
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tiempo_max_uso_minutos" className="text-xs font-semibold text-zinc-400">
            Tiempo máximo de uso (minutos)
          </label>
          <input
            id="tiempo_max_uso_minutos"
            name="tiempo_max_uso_minutos"
            type="number"
            min={1}
            max={60}
            defaultValue={10}
            required
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
          <p className="text-xs text-zinc-500">Recomendado: entre 5 y 10 minutos por bloque.</p>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-gradient-to-r from-emerald-400 to-emerald-500 py-2.5 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:-translate-y-0.5 hover:shadow-emerald-500/40"
        >
          Crear máquina
        </button>
      </form>
    </div>
  );
}
