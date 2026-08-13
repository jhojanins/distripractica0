import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TurnoFit — Pantallas",
  description: "Estado de máquinas en tiempo real para TVs del gimnasio.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
