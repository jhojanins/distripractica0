import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { actualizarMaquina } from "../../actions";

export default async function EditarMaquinaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: maquina } = await supabase
    .from("maquinas")
    .select("*")
    .eq("id", id)
    .single();

  if (!maquina) {
    notFound();
  }

  const actualizarConId = actualizarMaquina.bind(null, id);

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <Link href="/maquinas" className="text-sm text-neutral-400 hover:text-neutral-100">
          ← Máquinas
        </Link>
        <h1 className="mt-2 text-2xl font-bold">Editar máquina</h1>
      </div>

      {error && (
        <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>
      )}

      <form
        action={actualizarConId}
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
            defaultValue={maquina.nombre}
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
            defaultValue={maquina.tipo}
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
            required
            defaultValue={maquina.tiempo_max_uso_minutos}
            className="w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm outline-none focus:border-amber-500"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-neutral-400">
          <input
            type="checkbox"
            name="fuera_de_servicio"
            defaultChecked={maquina.estado === "fuera_de_servicio"}
            className="h-4 w-4 rounded border-neutral-700 bg-neutral-950 accent-amber-500"
          />
          Marcar como fuera de servicio
        </label>
        {maquina.estado === "ocupada" && (
          <p className="text-xs text-neutral-500">
            Ahora mismo está ocupada por una reserva activa; el estado se libera solo.
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-md bg-amber-500 px-3 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400"
        >
          Guardar cambios
        </button>
      </form>
    </div>
  );
}
