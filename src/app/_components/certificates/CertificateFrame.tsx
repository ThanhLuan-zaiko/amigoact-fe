import {
  connectorY,
  cornerMarks,
  FRAME,
  FRAME_TEXT,
  introY,
  qrPath,
  type Segment,
  subtitleRules,
} from "@/lib/certificateFrame";
import { type Layout, PAGE_HEIGHT, PAGE_WIDTH } from "@/lib/certificates";

function Line({
  segment,
  className,
}: {
  segment: Segment;
  className?: string;
}) {
  return (
    <line
      x1={segment.x1}
      y1={segment.y1}
      x2={segment.x2}
      y2={segment.y2}
      className={className}
    />
  );
}

function Label({
  x,
  y,
  size,
  spacing,
  className,
  children,
}: {
  x: number;
  y: number;
  size: number;
  spacing?: number;
  className: string;
  children: string;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      letterSpacing={spacing}
      textAnchor="middle"
      dominantBaseline="middle"
      className={className}
    >
      {children}
    </text>
  );
}

// The built-in frame of a certificate without a background picture, the same
// drawing as the PDF (see certificateFrame.ts). It goes under the five texts.
export default function CertificateFrame({
  layout,
  issuer,
  verifyUrl,
}: {
  layout: Layout;
  issuer: string;
  verifyUrl: string;
}) {
  const center = PAGE_WIDTH / 2;
  const nameX = (layout.name.x / 100) * PAGE_WIDTH;
  const middle = connectorY(layout);
  const qr = qrPath(verifyUrl);
  const qrLeft = FRAME.qrX - FRAME.qrSize / 2;
  const qrTop = FRAME.qrY - FRAME.qrSize / 2;
  const muted = "fill-slate-500";
  return (
    <g>
      {[
        [FRAME.outerInset, FRAME.outerStroke],
        [FRAME.innerInset, FRAME.innerStroke],
      ].map(([inset, stroke]) => (
        <rect
          key={inset}
          x={inset}
          y={inset}
          width={PAGE_WIDTH - 2 * inset}
          height={PAGE_HEIGHT - 2 * inset}
          strokeWidth={stroke}
          className="fill-none stroke-teal-700"
        />
      ))}
      <g strokeWidth={FRAME.cornerStroke} className="stroke-teal-700">
        {cornerMarks().map((segment) => (
          <Line
            key={`${segment.x1}-${segment.y1}-${segment.x2}-${segment.y2}`}
            segment={segment}
          />
        ))}
      </g>
      <Label
        x={center}
        y={FRAME.issuerTopY}
        size={FRAME.issuerTopSize}
        spacing={FRAME.issuerTopSpacing}
        className={muted}
      >
        {issuer.toUpperCase()}
      </Label>
      <Label
        x={center}
        y={FRAME.titleY}
        size={FRAME.titleSize}
        spacing={FRAME.titleSpacing}
        className="fill-teal-800 font-bold"
      >
        {FRAME_TEXT.title}
      </Label>
      <Label
        x={center}
        y={FRAME.subtitleY}
        size={FRAME.subtitleSize}
        spacing={FRAME.subtitleSpacing}
        className="fill-teal-700"
      >
        {FRAME_TEXT.subtitle}
      </Label>
      <g strokeWidth={FRAME.innerStroke} className="stroke-teal-700">
        {subtitleRules().map((segment) => (
          <Line key={segment.x1} segment={segment} />
        ))}
      </g>
      <Label
        x={nameX}
        y={introY(layout)}
        size={FRAME.phraseSize}
        className={muted}
      >
        {FRAME_TEXT.intro}
      </Label>
      {middle === null ? null : (
        <Label
          x={nameX}
          y={middle}
          size={FRAME.connectorSize}
          className={muted}
        >
          {FRAME_TEXT.connector}
        </Label>
      )}
      <Line
        segment={{
          x1: FRAME.issuerX - FRAME.signHalf,
          y1: FRAME.signLineY,
          x2: FRAME.issuerX + FRAME.signHalf,
          y2: FRAME.signLineY,
        }}
        className="stroke-slate-300 [stroke-width:0.6]"
      />
      <Label
        x={FRAME.issuerX}
        y={FRAME.issuerLabelY}
        size={FRAME.issuerLabelSize}
        className={muted}
      >
        {FRAME_TEXT.issuerLabel}
      </Label>
      <Label
        x={FRAME.issuerX}
        y={FRAME.issuerNameY}
        size={FRAME.issuerNameSize}
        className="fill-slate-900 font-bold"
      >
        {issuer}
      </Label>
      <g
        transform={`translate(${qrLeft} ${qrTop}) scale(${FRAME.qrSize / qr.count})`}
        shapeRendering="crispEdges"
      >
        <path d={qr.path} className="fill-slate-900" />
      </g>
      <Label
        x={FRAME.qrX}
        y={FRAME.qrY + FRAME.qrSize / 2 + FRAME.qrCaptionGap}
        size={FRAME.qrCaptionSize}
        className={muted}
      >
        {FRAME_TEXT.qrCaption}
      </Label>
    </g>
  );
}
