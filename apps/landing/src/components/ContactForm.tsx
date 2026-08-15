"use client";

import { useState } from "react";

// Formulario visual: todavía no hay backend de contacto armado, así que
// el envío solo simula éxito en el cliente. El día que exista un endpoint
// (o se decida mandarlo por mailto/una integración), acá es donde se
// conecta — el resto del formulario ya queda listo.
export function ContactForm() {
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEnviado(true);
  };

  if (enviado) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/30">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="mt-4 text-xl font-black uppercase tracking-tight">¡Gracias!</h3>
        <p className="mt-2 text-sm text-zinc-400">
          Recibimos tu mensaje. Te vamos a contactar a la brevedad para
          contarte cómo llevar TurnoFit a tu gimnasio.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="nombre" className="text-xs font-semibold text-zinc-400">
            Tu nombre
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            required
            placeholder="Juan Pérez"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="gimnasio" className="text-xs font-semibold text-zinc-400">
            Nombre del gimnasio
          </label>
          <input
            id="gimnasio"
            name="gimnasio"
            type="text"
            required
            placeholder="Power Gym"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-xs font-semibold text-zinc-400">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="vos@tugimnasio.com"
          className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="mensaje" className="text-xs font-semibold text-zinc-400">
          Contanos sobre tu gimnasio
        </label>
        <textarea
          id="mensaje"
          name="mensaje"
          rows={4}
          placeholder="Cuántas máquinas tenés, cuántos socios, qué problema querés resolver..."
          className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      <button
        type="submit"
        className="w-full rounded-xl bg-gradient-to-r from-emerald-400 to-emerald-500 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:-translate-y-0.5 hover:shadow-emerald-500/40 sm:w-auto sm:px-8"
      >
        Enviar mensaje
      </button>
    </form>
  );
}
