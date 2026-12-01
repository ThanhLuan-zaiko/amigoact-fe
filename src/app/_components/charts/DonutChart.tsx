"use client";

import { type PointerEvent, useCallback, useMemo, useState } from "react";
import { donutSlices, sliceAt } from "@/lib/chartGeometry";
import {
  type ChartTone,
  type ChartUnit,
  percentText,
  valueTextFor,
} from "@/lib/chartText";
import { fitText, label, strokeRingArc } from "./draw";
import Swatches, { TONE_DOT } from "./Swatches";
import { type Paint, useCanvas } from "./useCanvas";

export type DonutItem = {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
};

type DonutChartProps = {
  items: DonutItem[];
  totalLabel: string;
  description: string;
  unit?: ChartUnit;
};

const RING_THICKNESS = 22;
const RING_INSET = 10;

// Proportional ring drawn on Canvas 2D, paired with a legend showing counts and shares.
export default function DonutChart({
  items,
  totalLabel,
  description,
  unit = "count",
}: DonutChartProps) {
  const formatValue = valueTextFor(unit);
  const [active, setActive] = useState<number | null>(null);
  const total = useMemo(
    () => items.reduce((sum, item) => sum + Math.max(item.value, 0), 0),
    [items],
  );
  const slices = useMemo(
    () => donutSlices(items.map((item) => item.value)),
    [items],
  );

  const draw = useCallback(
    ({ context, width, height, palette, font }: Paint) => {
      const cx = width / 2;
      const cy = height / 2;
      const outer = Math.min(cx, cy) - RING_INSET;
      const mid = outer - RING_THICKNESS / 2;
      if (mid <= 0) return;

      strokeRingArc(
        context,
        cx,
        cy,
        mid,
        RING_THICKNESS,
        0,
        Math.PI * 2,
        palette.track,
      );

      if (total > 0) {
        slices.forEach((slice, index) => {
          if (slice.value <= 0) return;
          const isActive = active === index;
          context.save();
          context.globalAlpha = active !== null && !isActive ? 0.35 : 1;
          strokeRingArc(
            context,
            cx,
            cy,
            mid,
            isActive ? RING_THICKNESS + 4 : RING_THICKNESS,
            slice.startAngle,
            slice.endAngle,
            palette[items[index].tone] ?? palette.primary,
          );
          context.restore();
        });
      }

      const focused =
        active !== null && items[active] && items[active].value > 0
          ? items[active]
          : null;
      const innerWidth = (outer - RING_THICKNESS) * 1.65;
      const big = focused ? formatValue(focused.value) : formatValue(total);
      const subRaw = focused
        ? `${percentText(focused.value, total)} · ${focused.label}`
        : totalLabel;

      label(context, big, cx, cy - 8, {
        color: palette.ink,
        font,
        size: 22,
        weight: 700,
        align: "center",
      });
      context.font = `500 12px ${font}`;
      const sub = fitText(context, subRaw, innerWidth);
      label(context, sub, cx, cy + 14, {
        color: palette.muted,
        font,
        size: 12,
        weight: 500,
        align: "center",
      });
    },
    [items, slices, total, active, formatValue, totalLabel],
  );

  const { wrapperRef, canvasRef } = useCanvas(draw);

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (total <= 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const outer = Math.min(cx, cy) - RING_INSET;
    const dx = event.clientX - rect.left - cx;
    const dy = event.clientY - rect.top - cy;
    setActive(sliceAt(dx, dy, outer - RING_THICKNESS - 6, outer + 6, slices));
  }

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="relative size-44 shrink-0 sm:size-48"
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
      <ul className="flex w-full min-w-0 flex-1 flex-col gap-1.5">
        {items.map((item, index) => {
          const isActive = active === index;
          return (
            <li
              key={item.key}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              className={`flex items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                isActive ? "bg-slate-100 dark:bg-slate-800/70" : ""
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`size-2.5 shrink-0 rounded-full ${TONE_DOT[item.tone]}`}
                />
                <span className="truncate text-slate-700 dark:text-slate-300">
                  {item.label}
                </span>
              </span>
              <span className="flex shrink-0 items-baseline gap-2 tabular-nums">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatValue(item.value)}
                </span>
                <span className="w-10 text-right text-xs text-slate-500 dark:text-slate-400">
                  {percentText(item.value, total)}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="sr-only">
        <table>
          <caption>{description}</caption>
          <tbody>
            {items.map((item) => (
              <tr key={item.key}>
                <th scope="row">{item.label}</th>
                <td>
                  {formatValue(item.value)} ({percentText(item.value, total)})
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
