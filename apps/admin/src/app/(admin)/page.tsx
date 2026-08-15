import Link from "next/link";

const secciones = [
  {
    href: "/maquinas",
    titulo: "Máquinas",
    descripcion: "Alta, edición y baja de máquinas del gimnasio.",
  },
  {
    href: "/maquinas",
    titulo: "Códigos QR",
    descripcion: "Generá e imprimí el QR de cada máquina.",
  },
  {
    href: "/reservas",
    titulo: "Reservas y cola",
    descripcion: "Estado de reservas activas y lista de espera por máquina.",
  },
];

export default function AdminHome() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Panel de administración</h1>
        <p className="text-neutral-400">Gestión de máquinas, QR y reservas de TurnoFit.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {secciones.map((s) => (
          <Link
            key={s.titulo}
            href={s.href}
            className="rounded-xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-amber-500/50"
          >
            <h2 className="font-semibold">{s.titulo}</h2>
            <p className="mt-1 text-sm text-neutral-400">{s.descripcion}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
