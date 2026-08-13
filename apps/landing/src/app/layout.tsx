import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TurnoFit",
  description: "Reserva máquinas de gimnasio por QR, sin filas ni esperas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
