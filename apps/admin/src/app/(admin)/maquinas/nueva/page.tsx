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
        <Link href="/maquinas" className="text-sm text-neutral-400 hover:text-neutral-100">
          ← Máquinas
        </Link>
        <h1 className="mt-2 text-2xl font-bold">Nueva máquina</h1>
      </div>

      {error && (
        <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>
      )}

      <form
        action={crearMaquina}
        className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900 p-6"
      >
        <div className="space-y-1">
          <label htmlFor="nombre" className="text-sm text-neutral-400">
            Nombre
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            required
            placeholder="Cinta de correr 3"
            className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm outline-none focus:border-amber-500"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="tipo" className="text-sm text-neutral-400">
            Tipo
          </label>
          <input
            id="tipo"
            name="tipo"
            type="text"
            required
            placeholder="Cardio, Fuerza, Boxeo..."
            className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm outline-none focus:border-amber-500"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="tiempo_max_uso_minutos" className="text-sm text-neutral-400">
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
            className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm outline-none focus:border-amber-500"
          />
          <p className="text-xs text-neutral-500">Recomendado: entre 5 y 10 minutos por bloque.</p>
        </div>

        <button
          type="submit"
          className="w-full rounded-md bg-amber-500 px-3 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400"
        >
          Crear máquina
        </button>
      </form>
    </div>
  );
}
