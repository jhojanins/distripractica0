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
        <Link href="/maquinas" className="text-sm text-neutral-400 hover:text-neutral-100">
          ← Máquinas
        </Link>
        <div className="flex gap-3">
          <PrintButton className="rounded-md border border-neutral-700 px-3 py-1.5 text-sm hover:bg-neutral-900" />
          <a
            href={qrDataUrl}
            download={`qr-${maquina.qr_code}.png`}
            className="rounded-md bg-amber-500 px-3 py-1.5 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400"
          >
            Descargar PNG
          </a>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-xl border border-neutral-800 bg-neutral-900 p-8 text-center print:border-none print:bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element -- data URL generada server-side, no aplica next/image */}
        <img
          src={qrDataUrl}
          alt={`Código QR de ${maquina.nombre}`}
          width={256}
          height={256}
          className="rounded-lg bg-white p-3"
        />
        <div>
          <h1 className="text-lg font-bold text-neutral-100 print:text-black">{maquina.nombre}</h1>
          <p className="text-sm text-neutral-400 print:text-neutral-600">{maquina.tipo}</p>
        </div>
        <p className="text-xs text-neutral-600 print:text-neutral-500">{maquina.qr_code}</p>
      </div>
    </div>
  );
}
