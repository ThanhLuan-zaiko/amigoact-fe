import QRCode from "qrcode";
import QrPresentButton from "./QrPresentButton";

type SessionQrProps = {
  url: string;
  manualCode: string | null;
  title: string | null;
  closesAt: string | null;
};

// Rendered on the server, so the browser gets a picture and no QR library.
export default async function SessionQr({
  url,
  manualCode,
  title,
  closesAt,
}: SessionQrProps) {
  const svg = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
  });
  return (
    <QrPresentButton
      src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
      manualCode={manualCode}
      title={title}
      closesAt={closesAt}
    />
  );
}
