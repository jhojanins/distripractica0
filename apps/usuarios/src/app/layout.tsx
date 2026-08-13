import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TurnoFit — App de Usuarios",
  description: "Reserva de máquinas de gimnasio en tiempo real, escaneo QR y lista de espera.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TurnoFit",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark h-full">
      <body className="h-full bg-zinc-950 text-zinc-100 antialiased selection:bg-emerald-500 selection:text-zinc-950 font-sans">
        {children}
      </body>
    </html>
  );
}
