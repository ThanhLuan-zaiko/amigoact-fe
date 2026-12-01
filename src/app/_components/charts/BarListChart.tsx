"use client";

import { type PointerEvent, useCallback, useMemo, useState } from "react";
import { barLength, rowAt } from "@/lib/chartGeometry";
import {
  type ChartTone,
  type ChartUnit,
  percentText,
  valueTextFor,
} from "@/lib/chartText";
import { fillBar, fitText, label } from "./draw";
import Swatches from "./Swatches";
import { type Paint, useCanvas } from "./useCanvas";

export type BarRow = {
  key: string;
  label: string;
  hours: number;
  tone?: ChartTone;
};

type BarListChartProps = {
  rows: BarRow[];
  description: string;
  // What a value beside its bar counts. Hours by default; plain counts elsewhere.
  unit?: ChartUnit;
  tone?: ChartTone;
  showPercent?: boolean;
};

// One row is 48px: the name and value on top, a rounded pill bar below.
const ROW = 48;
const BAR = 10;
const PAD_X = 8;
// Literal classes, one per row count, because Tailwind cannot build a class at runtime.
const HEIGHTS = [
  "h-12",
  "h-24",
  "h-36",
  "h-48",
  "h-60",
  "h-72",
  "h-84",
  "h-96",
  "h-108",
  "h-120",
];

export default function BarListChart({
  rows,
  description,
  unit = "hours",
  tone = "teal",
  showPercent = false,
}: BarListChartProps) {
  const formatValue = valueTextFor(unit);
  const [active, setActive] = useState<number | null>(null);
  const total = useMemo(
    () => rows.reduce((sum, row) => sum + Math.max(row.hours, 0), 0),
    [rows],
  );
  const hasPerRowTone = useMemo(() => rows.some((row) => row.tone), [rows]);

  const draw = useCallback(
    ({ context, width, palette, font }: Paint) => {
      const max = Math.max(...rows.map((row) => row.hours), 0);
      const innerWidth = Math.max(width - PAD_X * 2, 0);

      rows.forEach((row, index) => {
        const top = index * ROW;
        const isActive = active === index;
        const barColor = palette[row.tone ?? tone] ?? palette.primary;

        if (isActive) {
          context.save();
          context.fillStyle = palette.highlight;
          context.beginPath();
          context.roundRect(0, top + 2, width, ROW - 4, 6);
          context.fill();
          context.restore();
        }

        const value = formatValue(row.hours);
        const pct = showPercent ? percentText(row.hours, total) : "";
        let rightEdge = width - PAD_X;

        if (pct) {
          label(context, pct, rightEdge, top + 16, {
            color: palette.muted,
            font,
            size: 12,
            weight: 500,
            align: "right",
          });
          rightEdge -= context.measureText(pct).width + 8;
        }

        label(context, value, rightEdge, top + 16, {
          color: palette.ink,
          font,
          size: 13,
          weight: 600,
          align: "right",
        });
        rightEdge -= context.measureText(value).width + 12;

        let textX = PAD_X;
        if (hasPerRowTone) {
          context.save();
          context.fillStyle = barColor;
          context.beginPath();
          context.arc(textX + 4, top + 16, 4, 0, Math.PI * 2);
          context.fill();
          context.restore();
          textX += 16;
        }

        context.font = `${isActive ? 600 : 500} 13px ${font}`;
        const name = fitText(
          context,
          row.label,
          Math.max(rightEdge - textX, 0),
        );
        label(context, name, textX, top + 16, {
          color: palette.ink,
          font,
          size: 13,
          weight: isActive ? 600 : 500,
        });

        const barTop = top + 30;
        fillBar(
          context,
          { x: PAD_X, y: barTop, width: innerWidth, height: BAR },
          palette.track,
          "pill",
        );
        context.save();
        context.globalAlpha = active !== null && !isActive ? 0.5 : 1;
        fillBar(
          context,
          {
            x: PAD_X,
            y: barTop,
            width: barLength(row.hours, max, innerWidth),
            height: BAR,
          },
          barColor,
          "pill",
        );
        context.restore();
      });
    },
    [rows, formatValue, tone, showPercent, total, active, hasPerRowTone],
  );

  const { wrapperRef, canvasRef } = useCanvas(draw);
  const height =
    HEIGHTS[Math.min(rows.length, HEIGHTS.length) - 1] ?? HEIGHTS[0];

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const y = event.clientY - event.currentTarget.getBoundingClientRect().top;
    setActive(rowAt(y, rows.length, ROW));
  }

  return (
    <>
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className={`relative w-full ${height}`}
      >
        <Swatches />
        <canvas
          ref={canvasRef}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerMove}
          onPointerLeave={() => setActive(null)}
          className="absolute inset-0 size-full cursor-pointer"
        />
      </div>
      <div className="sr-only">
        <table>
          <caption>{description}</caption>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.label}</th>
                <td>
                  {formatValue(row.hours)}
                  {showPercent ? ` (${percentText(row.hours, total)})` : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
