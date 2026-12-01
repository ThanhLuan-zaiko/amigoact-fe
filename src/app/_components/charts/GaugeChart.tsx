"use client";

import { useCallback } from "react";
import { gaugeAngles } from "@/lib/chartGeometry";
import { type ChartTone, countText, percentText } from "@/lib/chartText";
import { label } from "./draw";
import Swatches, { TONE_DOT } from "./Swatches";
import { type Paint, useCanvas } from "./useCanvas";

export type GaugeDetail = {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
};

type GaugeChartProps = {
  value: number;
  total: number;
  centerLabel: string;
  tone: ChartTone;
  description: string;
  details: GaugeDetail[];
};

const THICKNESS = 20;

// 180-degree semicircle KPI gauge drawn on Canvas 2D with breakdown counters below.
export default function GaugeChart({
  value,
  total,
  centerLabel,
  tone,
  description,
  details,
}: GaugeChartProps) {
  const fraction = total > 0 ? value / total : 0;

  const draw = useCallback(
    ({ context, width, height, palette, font }: Paint) => {
      const cx = width / 2;
      const radius = Math.min(width / 2 - THICKNESS, height - THICKNESS - 14);
      if (radius <= 0) return;
      const cy = height - 14;
      const { start, end, fullEnd } = gaugeAngles(fraction);

      context.save();
      context.lineWidth = THICKNESS;
      context.lineCap = "round";

      context.strokeStyle = palette.track;
      context.beginPath();
      context.arc(cx, cy, radius, start, fullEnd);
      context.stroke();

      if (end > start) {
        context.strokeStyle = palette[tone] ?? palette.primary;
        context.beginPath();
        context.arc(cx, cy, radius, start, end);
        context.stroke();
      }
      context.restore();

      label(context, percentText(value, total), cx, cy - radius * 0.42, {
        color: palette.ink,
        font,
        size: 28,
        weight: 700,
        align: "center",
      });
      label(
        context,
        `${countText(value)} / ${countText(total)} ${centerLabel}`,
        cx,
        cy - radius * 0.1,
        {
          color: palette.muted,
          font,
          size: 12,
          weight: 500,
          align: "center",
        },
      );
    },
    [fraction, value, total, centerLabel, tone],
  );

  const { wrapperRef, canvasRef } = useCanvas(draw);

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="relative h-36 w-full max-w-64"
      >
        <Swatches />
        <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      </div>
      <div className="grid w-full grid-cols-3 gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
        {details.map((item) => (
          <div
            key={item.key}
            className="flex flex-col items-center gap-0.5 text-center"
          >
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span
                aria-hidden="true"
                className={`size-2 shrink-0 rounded-full ${TONE_DOT[item.tone]}`}
              />
              <span className="truncate">{item.label}</span>
            </span>
            <span className="text-sm font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {countText(item.value)}
            </span>
          </div>
        ))}
      </div>
      <div className="sr-only">
        <table>
          <caption>{description}</caption>
          <tbody>
            {details.map((item) => (
              <tr key={item.key}>
                <th scope="row">{item.label}</th>
                <td>
                  {countText(item.value)} ({percentText(item.value, total)})
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
