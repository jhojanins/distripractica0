import { createClient } from "@/lib/supabase/server";
import { RealtimeRefresher } from "@/components/RealtimeRefresher";

function formatoFecha(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("es", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const RESERVA_ESTADO_LABEL: Record<string, string> = {
  activa: "Activa",
  completada: "Completada",
  cancelada: "Cancelada",
};

const RESERVA_ESTADO_ESTILO: Record<string, string> = {
  activa: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  completada: "border-zinc-700 bg-zinc-800 text-zinc-400",
  cancelada: "border-red-500/30 bg-red-500/10 text-red-400",
};

export default async function EstadisticasPage() {
  const supabase = await createClient();

  const [{ data: ultimasReservas, error: errorUltimas }, { data: todasReservas, error: errorTodas }] =
    await Promise.all([
      // Últimas reservas: solo el nombre de quien reservó, nunca el email.
      supabase
        .from("reservas")
        .select("id, hora_inicio, hora_fin, estado, maquinas(nombre), usuarios(nombre)")
        .order("hora_inicio", { ascending: false })
        .limit(15),
      supabase.from("reservas").select("maquina_id, maquinas(nombre)"),
    ]);

  const conteoPorMaquina = new Map<string, { nombre: string; total: number }>();
  (todasReservas ?? []).forEach((r) => {
    const nombre = r.maquinas?.nombre ?? "Máquina eliminada";
    const actual = conteoPorMaquina.get(r.maquina_id) ?? { nombre, total: 0 };
    actual.total += 1;
    conteoPorMaquina.set(r.maquina_id, actual);
  });

  const maquinasMasUsadas = [...conteoPorMaquina.values()]
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);

  const maxUso = maquinasMasUsadas[0]?.total ?? 1;

  return (
    <div className="space-y-10">
      <RealtimeRefresher tablas={["reservas"]} />
      <div>
        <h1 className="text-3xl font-black uppercase tracking-tight">Estadísticas</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Máquinas más usadas y últimas reservas. Se guarda solo el nombre de
          quien reservó, nunca el email.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Máquinas más usadas */}
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Máquinas más usadas
          </h2>

          {errorTodas && (
            <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-400">
              {errorTodas.message}
            </p>
          )}

          {maquinasMasUsadas.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 py-12 text-center text-sm text-zinc-500">
              Todavía no hay reservas registradas.
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
              {maquinasMasUsadas.map((m, i) => (
                <div key={m.nombre}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium text-zinc-200">
                      <span className="text-xs font-bold text-zinc-600">#{i + 1}</span>
                      {m.nombre}
                    </span>
                    <span className="font-bold text-emerald-400">
                      {m.total} {m.total === 1 ? "reserva" : "reservas"}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500"
                      style={{ width: `${Math.max(6, (m.total / maxUso) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Últimas reservas */}
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Últimas reservas
          </h2>

          {errorUltimas && (
            <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-400">
              {errorUltimas.message}
            </p>
          )}

          {ultimasReservas?.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 py-12 text-center text-sm text-zinc-500">
              Todavía no hay reservas registradas.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">
              {ultimasReservas?.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-zinc-100">{r.maquinas?.nombre}</p>
                    <p className="truncate text-xs text-zinc-500">
                      {r.usuarios?.nombre} · {formatoFecha(r.hora_inicio)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                      RESERVA_ESTADO_ESTILO[r.estado] ?? RESERVA_ESTADO_ESTILO.completada
                    }`}
                  >
                    {RESERVA_ESTADO_LABEL[r.estado] ?? r.estado}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
