"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@turnofit/shared";

export async function cancelarReserva(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  // RLS (reservas_update_propias) ya exige ser dueño o admin: esto solo
  // puede tocar reservas ajenas si quien llama es admin, sin importar
  // que un server action se pueda invocar fuera de esta página.
  const supabase = await createClient();
  await supabase.from("reservas").update({ estado: "cancelada" }).eq("id", id);

  revalidatePath("/reservas");
}

export async function cancelarColaEspera(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("cola_espera").update({ estado: "cancelado" }).eq("id", id);

  revalidatePath("/reservas");
}

export async function liberarVencidas() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: usuario } = await supabase
    .from("usuarios")
    .select("rol")
    .eq("id", user.id)
    .single();
  if (usuario?.rol !== "admin") return;

  // public.liberar_reservas_vencidas() solo tiene GRANT EXECUTE para
  // service_role (ver migración 0001), así que hace falta el cliente admin.
  const admin = createSupabaseAdminClient();
  await admin.rpc("liberar_reservas_vencidas");

  revalidatePath("/reservas");
}
