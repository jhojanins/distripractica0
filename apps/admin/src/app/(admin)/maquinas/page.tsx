import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { eliminarMaquina } from "./actions";
import type { EstadoMaquina } from "@turnofit/shared";

const ESTADO_ESTILO: Record<EstadoMaquina, string> = {
  libre: "bg-emerald-500/10 text-emerald-400",
  ocupada: "bg-amber-500/10 text-amber-400",
  fuera_de_servicio: "bg-red-500/10 text-red-400",
};

const ESTADO_LABEL: Record<EstadoMaquina, string> = {
  libre: "Libre",
  ocupada: "Ocupada",
  fuera_de_servicio: "Fuera de servicio",
};

export default async function MaquinasPage() {
  const supabase = await createClient();
  const { data: maquinas, error } = await supabase
    .from("maquinas")
    .select("*")
    .order("nombre");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Máquinas</h1>
          <p className="text-neutral-400">Alta, edición y baja de máquinas del gimnasio.</p>
        </div>
        <Link
          href="/maquinas/nueva"
          className="rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400"
        >
          + Nueva máquina
        </Link>
      </div>

      {error && (
        <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error.message}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-neutral-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-neutral-900 text-neutral-400">
            <tr>
              <th className="px-4 py-3 font-medium">Nombre</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">Tiempo máx.</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {maquinas?.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-3 font-medium">{m.nombre}</td>
                <td className="px-4 py-3 text-neutral-400">{m.tipo}</td>
                <td className="px-4 py-3 text-neutral-400">{m.tiempo_max_uso_minutos} min</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${ESTADO_ESTILO[m.estado]}`}
                  >
                    {ESTADO_LABEL[m.estado]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-3">
                    <Link
                      href={`/maquinas/${m.id}/editar`}
                      className="text-neutral-400 hover:text-amber-400"
                    >
                      Editar
                    </Link>
                    <Link
                      href={`/maquinas/${m.id}/qr`}
                      className="text-neutral-400 hover:text-amber-400"
                    >
                      QR
                    </Link>
                    <form action={eliminarMaquina}>
                      <input type="hidden" name="id" value={m.id} />
                      <ConfirmSubmitButton
                        confirmMessage={`¿Eliminar "${m.nombre}"? Esta acción no se puede deshacer.`}
                        className="text-neutral-400 hover:text-red-400"
                      >
                        Eliminar
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {maquinas?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                  Todavía no hay máquinas cargadas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
