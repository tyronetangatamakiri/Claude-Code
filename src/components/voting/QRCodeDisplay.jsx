import { QRCodeSVG } from 'qrcode.react';
import './QRCodeDisplay.css';

export default function QRCodeDisplay({ url, sessionToken }) {
  if (!url) return null;

  return (
    <div className="qr-display">
      <div className="qr-wrapper">
        <QRCodeSVG
          value={url}
          size={200}
          bgColor="var(--surface)"
          fgColor="var(--text)"
          level="M"
        />
      </div>
      <p className="qr-instruction">
        Scan to join the battle and vote!
      </p>
      <p className="qr-url">{url}</p>
    </div>
  );
}
