import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  label?: string;
  className?: string;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 64,
  label = 'সদস্য আইডি কার্ড কিউআর কোড',
  className = '',
}) => {
  const { moduleCount, pathData } = useMemo(() => {
    const qr = QRCode.create(value || 'https://example.com', {
      errorCorrectionLevel: 'M',
    });
    const count = qr.modules.size;
    let d = '';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.modules.get(r, c)) {
          d += `M${c + 1},${r + 1}h1v1h-1z`;
        }
      }
    }
    return { moduleCount: count, pathData: d };
  }, [value]);

  const viewSize = moduleCount + 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect x="0" y="0" width={viewSize} height={viewSize} fill="#ffffff" />
      <path d={pathData} fill="#0f172a" />
    </svg>
  );
};
