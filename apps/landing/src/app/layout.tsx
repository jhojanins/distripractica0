import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TurnoFit",
  description: "Reserva máquinas de gimnasio por QR, sin filas ni esperas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body className="bg-zinc-950 text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
