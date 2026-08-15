import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { RealtimeRefresher } from "@/components/RealtimeRefresher";
import { eliminarMaquina } from "./actions";
import type { EstadoMaquina } from "@turnofit/shared";

const ESTADO_ESTILO: Record<EstadoMaquina, string> = {
  libre: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  ocupada: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  fuera_de_servicio: "border-red-500/30 bg-red-500/10 text-red-400",
};

const ESTADO_DOT: Record<EstadoMaquina, string> = {
  libre: "bg-emerald-400",
  ocupada: "bg-amber-400 animate-pulse",
  fuera_de_servicio: "bg-red-400",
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
    <div className="space-y-6">
      <RealtimeRefresher tablas={["maquinas"]} />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight">Máquinas</h1>
          <p className="mt-1 text-sm text-zinc-400">Alta, edición y baja de máquinas del gimnasio.</p>
        </div>
        <Link
          href="/maquinas/nueva"
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 px-4 py-2 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:shadow-emerald-500/30"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
          </svg>
          Nueva máquina
        </Link>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-400">
          {error.message}
        </p>
      )}

      {maquinas?.length === 0 && (
        <div className="rounded-2xl border border-dashed border-zinc-800 py-16 text-center text-sm text-zinc-500">
          Todavía no hay máquinas cargadas.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {maquinas?.map((m) => (
          <div
            key={m.id}
            className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-zinc-700"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{m.tipo}</span>
                <h3 className="mt-0.5 text-base font-bold text-zinc-100">{m.nombre}</h3>
              </div>
              <span
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${ESTADO_ESTILO[m.estado]}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${ESTADO_DOT[m.estado]}`} />
                {ESTADO_LABEL[m.estado]}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-1.5 text-xs text-zinc-500">
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Tope de {m.tiempo_max_uso_minutos} min por turno
            </div>

            <div className="mt-4 flex items-center gap-2 border-t border-zinc-800/80 pt-4 text-xs">
              <Link
                href={`/maquinas/${m.id}/editar`}
                className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 font-semibold text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-400"
              >
                Editar
              </Link>
              <Link
                href={`/maquinas/${m.id}/qr`}
                className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 font-semibold text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-400"
              >
                QR
              </Link>
              <form action={eliminarMaquina} className="ml-auto">
                <input type="hidden" name="id" value={m.id} />
                <ConfirmSubmitButton
                  confirmMessage={`¿Eliminar "${m.nombre}"? Esta acción no se puede deshacer.`}
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 font-semibold text-zinc-400 transition hover:border-red-500/40 hover:text-red-400"
                >
                  Eliminar
                </ConfirmSubmitButton>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
