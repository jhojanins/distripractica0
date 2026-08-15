import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { generarQrDataUrl } from "@/lib/qr";
import { PrintButton } from "@/components/PrintButton";

export default async function QrMaquinaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const { data: maquina } = await supabase
    .from("maquinas")
    .select("*")
    .eq("id", id)
    .single();

  if (!maquina) {
    notFound();
  }

  const usuariosUrl = process.env.NEXT_PUBLIC_USUARIOS_URL ?? "http://localhost:3001";
  const urlDestino = `${usuariosUrl}/maquina/${maquina.qr_code}`;
  const qrDataUrl = await generarQrDataUrl(urlDestino);

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <Link
          href="/maquinas"
          className="inline-flex items-center gap-1 text-sm text-zinc-400 transition hover:text-zinc-100"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Máquinas
        </Link>
        <div className="flex gap-2">
          <PrintButton className="rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800" />
          <a
            href={qrDataUrl}
            download={`qr-${maquina.qr_code}.png`}
            className="rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:shadow-emerald-500/30"
          >
            Descargar PNG
          </a>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center print:border-none print:bg-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-16 flex justify-center print:hidden"
        >
          <div className="h-48 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
        </div>
        <div className="relative flex flex-col items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- data URL generada server-side, no aplica next/image */}
          <img
            src={qrDataUrl}
            alt={`Código QR de ${maquina.nombre}`}
            width={256}
            height={256}
            className="rounded-xl bg-white p-3 shadow-xl shadow-black/30"
          />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 print:text-emerald-700">
              {maquina.tipo}
            </span>
            <h1 className="mt-0.5 text-lg font-extrabold text-zinc-100 print:text-black">{maquina.nombre}</h1>
          </div>
          <p className="rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 font-mono text-xs text-zinc-500 print:border-zinc-300 print:text-zinc-500">
            {maquina.qr_code}
          </p>
        </div>
      </div>
    </div>
  );
}
