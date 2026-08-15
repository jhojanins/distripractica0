import { createClient } from "@/lib/supabase/server";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { RealtimeRefresher } from "@/components/RealtimeRefresher";
import { cancelarReserva, cancelarColaEspera, liberarVencidas } from "./actions";

function formatoHora(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
}

const COLA_ESTADO_LABEL: Record<string, string> = {
  esperando: "Esperando",
  notificado: "Notificado",
};

export default async function ReservasPage() {
  const supabase = await createClient();

  const [{ data: reservas, error: errorReservas }, { data: cola, error: errorCola }] =
    await Promise.all([
      supabase
        .from("reservas")
        .select("id, hora_inicio, hora_fin, maquinas(nombre), usuarios(nombre)")
        .eq("estado", "activa")
        .order("hora_fin"),
      supabase
        .from("cola_espera")
        .select("id, posicion, estado, fecha, maquinas(nombre), usuarios(nombre)")
        .in("estado", ["esperando", "notificado"])
        .order("posicion"),
    ]);

  return (
    <div className="space-y-10">
      <RealtimeRefresher tablas={["reservas", "cola_espera"]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight">Reservas y cola</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Reservas activas y lista de espera en tiempo real por máquina.
          </p>
        </div>
        <form action={liberarVencidas}>
          <button
            type="submit"
            className="rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800"
          >
            Liberar reservas vencidas
          </button>
        </form>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Reservas activas
        </h2>
        {errorReservas && (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-400">
            {errorReservas.message}
          </p>
        )}

        {reservas?.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 py-12 text-center text-sm text-zinc-500">
            No hay reservas activas ahora mismo.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {reservas?.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-zinc-100">{r.maquinas?.nombre}</h3>
                    <p className="text-xs text-zinc-400">{r.usuarios?.nombre}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                    {formatoHora(r.hora_inicio)}–{formatoHora(r.hora_fin)}
                  </span>
                </div>
                <form action={cancelarReserva} className="mt-3 border-t border-zinc-800/80 pt-3">
                  <input type="hidden" name="id" value={r.id} />
                  <ConfirmSubmitButton
                    confirmMessage="¿Cancelar esta reserva?"
                    className="text-xs font-semibold text-zinc-500 transition hover:text-red-400"
                  >
                    Cancelar reserva
                  </ConfirmSubmitButton>
                </form>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          Cola de espera
        </h2>
        {errorCola && (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-400">
            {errorCola.message}
          </p>
        )}

        {cola?.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 py-12 text-center text-sm text-zinc-500">
            Nadie está en cola ahora mismo.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-zinc-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-900/80 text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Máquina</th>
                  <th className="px-4 py-3 font-medium">Usuario</th>
                  <th className="px-4 py-3 font-medium">Posición</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {cola?.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-medium">{c.maquinas?.nombre}</td>
                    <td className="px-4 py-3 text-zinc-400">{c.usuarios?.nombre}</td>
                    <td className="px-4 py-3 text-zinc-400">#{c.posicion}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                          c.estado === "notificado"
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                            : "border-amber-500/30 bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {COLA_ESTADO_LABEL[c.estado] ?? c.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <form action={cancelarColaEspera}>
                        <input type="hidden" name="id" value={c.id} />
                        <ConfirmSubmitButton
                          confirmMessage="¿Sacar a esta persona de la cola?"
                          className="text-zinc-400 transition hover:text-red-400"
                        >
                          Quitar
                        </ConfirmSubmitButton>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
