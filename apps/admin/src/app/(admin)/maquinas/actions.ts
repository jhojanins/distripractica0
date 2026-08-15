"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function slugify(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quita tildes tras la normalización NFD
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function generarQrCode(nombre: string) {
  const sufijo = Math.random().toString(36).slice(2, 8);
  return `${slugify(nombre) || "maquina"}-${sufijo}`;
}

function leerDatosFormulario(formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const tipo = String(formData.get("tipo") ?? "").trim();
  const tiempoRaw = String(formData.get("tiempo_max_uso_minutos") ?? "10");
  const tiempo_max_uso_minutos = Math.min(60, Math.max(1, Number(tiempoRaw) || 10));

  return { nombre, tipo, tiempo_max_uso_minutos };
}

export async function crearMaquina(formData: FormData) {
  const { nombre, tipo, tiempo_max_uso_minutos } = leerDatosFormulario(formData);

  if (!nombre || !tipo) {
    redirect(
      `/maquinas/nueva?error=${encodeURIComponent("Nombre y tipo son obligatorios.")}`
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.from("maquinas").insert({
    nombre,
    tipo,
    tiempo_max_uso_minutos,
    qr_code: generarQrCode(nombre),
  });

  if (error) {
    redirect(`/maquinas/nueva?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/maquinas");
  redirect("/maquinas");
}

export async function actualizarMaquina(id: string, formData: FormData) {
  const { nombre, tipo, tiempo_max_uso_minutos } = leerDatosFormulario(formData);
  const fueraDeServicio = formData.get("fuera_de_servicio") === "on";

  if (!nombre || !tipo) {
    redirect(
      `/maquinas/${id}/editar?error=${encodeURIComponent("Nombre y tipo son obligatorios.")}`
    );
  }

  const supabase = await createClient();

  // Si se destilda "fuera de servicio", solo la volvemos a 'libre' cuando no
  // está 'ocupada' en este momento (una reserva activa manda sobre esto).
  let estado: "libre" | "fuera_de_servicio" | undefined;
  if (fueraDeServicio) {
    estado = "fuera_de_servicio";
  } else {
    const { data: actual } = await supabase
      .from("maquinas")
      .select("estado")
      .eq("id", id)
      .single();
    if (actual?.estado === "fuera_de_servicio") {
      estado = "libre";
    }
  }

  const { error } = await supabase
    .from("maquinas")
    .update({ nombre, tipo, tiempo_max_uso_minutos, ...(estado ? { estado } : {}) })
    .eq("id", id);

  if (error) {
    redirect(`/maquinas/${id}/editar?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/maquinas");
  redirect("/maquinas");
}

export async function eliminarMaquina(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("maquinas").delete().eq("id", id);

  revalidatePath("/maquinas");
}
