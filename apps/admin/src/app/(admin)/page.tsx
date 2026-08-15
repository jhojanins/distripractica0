import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { RealtimeRefresher } from "@/components/RealtimeRefresher";

const secciones = [
  {
    href: "/maquinas",
    titulo: "Máquinas",
    descripcion: "Alta, edición y baja de máquinas del gimnasio.",
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M9 3v2m6-2v2M5 8h14M6 8v11a2 2 0 002 2h8a2 2 0 002-2V8H6z"
      />
    ),
  },
  {
    href: "/maquinas",
    titulo: "Códigos QR",
    descripcion: "Generá e imprimí el QR de cada máquina.",
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9zM12 17a4 4 0 100-8 4 4 0 000 8z"
      />
    ),
  },
  {
    href: "/reservas",
    titulo: "Reservas y cola",
    descripcion: "Estado de reservas activas y lista de espera por máquina.",
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
  },
  {
    href: "/estadisticas",
    titulo: "Estadísticas",
    descripcion: "Máquinas más usadas y últimas reservas.",
    icono: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        d="M3 13.5l3-3 3 3 5-5m0 0h-3.5M14 5.5H17.5V9"
      />
    ),
  },
];

export default async function AdminHome() {
  const supabase = await createClient();

  const [{ count: totalMaquinas }, { count: ocupadas }, { count: enCola }] = await Promise.all([
    supabase.from("maquinas").select("id", { count: "exact", head: true }),
    supabase.from("maquinas").select("id", { count: "exact", head: true }).eq("estado", "ocupada"),
    supabase
      .from("cola_espera")
      .select("id", { count: "exact", head: true })
      .in("estado", ["esperando", "notificado"]),
  ]);

  const stats = [
    { label: "Máquinas cargadas", valor: totalMaquinas ?? 0 },
    { label: "Ocupadas ahora", valor: ocupadas ?? 0 },
    { label: "Personas en cola", valor: enCola ?? 0 },
  ];

  return (
    <div className="space-y-10">
      <RealtimeRefresher tablas={["maquinas", "reservas", "cola_espera"]} />
      <div>
        <h1 className="text-3xl font-black uppercase tracking-tight">Panel de administración</h1>
        <p className="mt-1 text-sm text-zinc-400">Gestión de máquinas, QR y reservas de TurnoFit.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
          >
            <div className="text-3xl font-extrabold text-emerald-400">{s.valor}</div>
            <div className="mt-1 text-xs text-zinc-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {secciones.map((s) => (
          <Link
            key={s.titulo}
            href={s.href}
            className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:-translate-y-1 hover:border-emerald-500/40 hover:bg-zinc-900"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl transition group-hover:bg-emerald-500/20"
            />
            <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 transition group-hover:bg-emerald-500 group-hover:text-zinc-950">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {s.icono}
              </svg>
            </div>
            <h2 className="relative mt-4 font-bold text-zinc-100">{s.titulo}</h2>
            <p className="relative mt-1 text-sm text-zinc-400">{s.descripcion}</p>
            <span className="relative mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 opacity-0 transition group-hover:opacity-100">
              Ir ahora
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
