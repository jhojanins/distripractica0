import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "./actions";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: usuario } = await supabase
    .from("usuarios")
    .select("nombre, rol")
    .eq("id", user.id)
    .single();

  if (usuario?.rol !== "admin") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-neutral-950 px-6 text-center text-neutral-100">
        <h1 className="text-xl font-bold">Sin permisos de administrador</h1>
        <p className="max-w-sm text-neutral-400">
          Tu cuenta ({user.email}) existe pero todavía no tiene rol de admin.
          Pedile a quien ya sea admin que te lo asigne.
        </p>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-md border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-900"
          >
            Cerrar sesión
          </button>
        </form>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="flex items-center justify-between border-b border-neutral-800 px-6 py-4 print:hidden">
        <div className="flex items-center gap-6">
          <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-400">
            TurnoFit Admin
          </span>
          <nav className="flex gap-4 text-sm text-neutral-400">
            <Link href="/" className="hover:text-neutral-100">
              Panel
            </Link>
            <Link href="/maquinas" className="hover:text-neutral-100">
              Máquinas
            </Link>
            <Link href="/reservas" className="hover:text-neutral-100">
              Reservas y cola
            </Link>
          </nav>
        </div>
        <form action={logout} className="flex items-center gap-3">
          <span className="text-sm text-neutral-400">{usuario.nombre}</span>
          <button
            type="submit"
            className="rounded-md border border-neutral-700 px-3 py-1.5 text-sm hover:bg-neutral-900"
          >
            Cerrar sesión
          </button>
        </form>
      </header>
      <main className="p-6">{children}</main>
    </div>
  );
}
