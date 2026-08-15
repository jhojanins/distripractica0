import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/AdminNav";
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
      <main className="relative flex min-h-screen flex-col items-center justify-center gap-4 overflow-hidden bg-zinc-950 px-6 text-center text-zinc-100">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-32 flex justify-center"
        >
          <div className="h-96 w-[42rem] rounded-full bg-red-500/10 blur-[100px]" />
        </div>
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
          <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.75"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
        </div>
        <h1 className="relative text-xl font-extrabold tracking-tight">Sin permisos de administrador</h1>
        <p className="relative max-w-sm text-sm text-zinc-400">
          Tu cuenta ({user.email}) existe pero todavía no tiene rol de admin.
          Pedile a quien ya sea admin que te lo asigne.
        </p>
        <form action={logout} className="relative">
          <button
            type="submit"
            className="rounded-full border border-zinc-700 bg-zinc-900 px-5 py-2 text-sm font-semibold transition hover:bg-zinc-800"
          >
            Cerrar sesión
          </button>
        </form>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-40 border-b border-zinc-900/80 bg-zinc-950/70 backdrop-blur-lg print:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 text-xs font-extrabold text-zinc-950 shadow-md shadow-emerald-500/25">
                TF
              </div>
              <span className="hidden text-sm font-bold tracking-tight sm:inline">Admin</span>
            </div>
            <AdminNav />
          </div>
          <form action={logout} className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-sm text-zinc-400 sm:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] font-extrabold text-emerald-400">
                {usuario.nombre.trim().charAt(0).toUpperCase() || "?"}
              </span>
              {usuario.nombre}
            </span>
            <button
              type="submit"
              className="rounded-full border border-zinc-800 bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
