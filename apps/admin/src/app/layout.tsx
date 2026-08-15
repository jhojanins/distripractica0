import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TurnoFit — Admin",
  description: "Panel de administración: máquinas, QR y estadísticas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body className="bg-zinc-950 text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
