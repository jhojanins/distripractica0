import { createClient } from "@/lib/supabase/server";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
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
    <div className="mx-auto max-w-4xl space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reservas y cola</h1>
          <p className="text-neutral-400">
            Reservas activas y lista de espera en tiempo real por máquina.
          </p>
        </div>
        <form action={liberarVencidas}>
          <button
            type="submit"
            className="rounded-md border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-900"
          >
            Liberar reservas vencidas
          </button>
        </form>
      </div>

      <section className="space-y-3">
        <h2 className="font-semibold">Reservas activas</h2>
        {errorReservas && (
          <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {errorReservas.message}
          </p>
        )}
        <div className="overflow-x-auto rounded-xl border border-neutral-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-900 text-neutral-400">
              <tr>
                <th className="px-4 py-3 font-medium">Máquina</th>
                <th className="px-4 py-3 font-medium">Usuario</th>
                <th className="px-4 py-3 font-medium">Desde</th>
                <th className="px-4 py-3 font-medium">Hasta</th>
                <th className="px-4 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {reservas?.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium">{r.maquinas?.nombre}</td>
                  <td className="px-4 py-3 text-neutral-400">{r.usuarios?.nombre}</td>
                  <td className="px-4 py-3 text-neutral-400">{formatoHora(r.hora_inicio)}</td>
                  <td className="px-4 py-3 text-neutral-400">{formatoHora(r.hora_fin)}</td>
                  <td className="px-4 py-3">
                    <form action={cancelarReserva}>
                      <input type="hidden" name="id" value={r.id} />
                      <ConfirmSubmitButton
                        confirmMessage="¿Cancelar esta reserva?"
                        className="text-neutral-400 hover:text-red-400"
                      >
                        Cancelar
                      </ConfirmSubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
              {reservas?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                    No hay reservas activas ahora mismo.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Cola de espera</h2>
        {errorCola && (
          <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {errorCola.message}
          </p>
        )}
        <div className="overflow-x-auto rounded-xl border border-neutral-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-900 text-neutral-400">
              <tr>
                <th className="px-4 py-3 font-medium">Máquina</th>
                <th className="px-4 py-3 font-medium">Usuario</th>
                <th className="px-4 py-3 font-medium">Posición</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {cola?.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-medium">{c.maquinas?.nombre}</td>
                  <td className="px-4 py-3 text-neutral-400">{c.usuarios?.nombre}</td>
                  <td className="px-4 py-3 text-neutral-400">#{c.posicion}</td>
                  <td className="px-4 py-3 text-neutral-400">
                    {COLA_ESTADO_LABEL[c.estado] ?? c.estado}
                  </td>
                  <td className="px-4 py-3">
                    <form action={cancelarColaEspera}>
                      <input type="hidden" name="id" value={c.id} />
                      <ConfirmSubmitButton
                        confirmMessage="¿Sacar a esta persona de la cola?"
                        className="text-neutral-400 hover:text-red-400"
                      >
                        Quitar
                      </ConfirmSubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
              {cola?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                    Nadie está en cola ahora mismo.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
