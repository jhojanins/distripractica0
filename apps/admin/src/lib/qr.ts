import QRCode from "qrcode";

/** Genera el QR como PNG data URL (server-side, sin depender del canvas del browser). */
export async function generarQrDataUrl(texto: string) {
  return QRCode.toDataURL(texto, {
    width: 512,
    margin: 2,
    color: { dark: "#000000", light: "#ffffff" },
  });
}
