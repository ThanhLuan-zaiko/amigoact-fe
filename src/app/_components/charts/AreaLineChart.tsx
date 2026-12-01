"use client";

import { type PointerEvent, useCallback, useState } from "react";
import {
  labelStride,
  linePoints,
  nearestIndex,
  niceScale,
  plotBox,
  yOf,
} from "@/lib/chartGeometry";
import { type ChartTone, type ChartUnit, valueTextFor } from "@/lib/chartText";
import { hairline, label } from "./draw";
import Swatches, { TONE_DOT } from "./Swatches";
import { type Paint, useCanvas } from "./useCanvas";

export type AreaPoint = {
  key: string;
  label: string;
  title: string;
  value: number;
};

type AreaLineChartProps = {
  points: AreaPoint[];
  seriesLabel: string;
  description: string;
  unit?: ChartUnit;
  tone?: ChartTone;
};

const PADDING = { top: 22, right: 12, bottom: 26, left: 40 };
const LABEL_WIDTH = 44;

function plotFor(width: number, height: number) {
  return plotBox(width, height, PADDING);
}

// Trend line with flat tinted area fill and crosshair hover on Canvas 2D.
export default function AreaLineChart({
  points,
  seriesLabel,
  description,
  unit = "count",
  tone = "violet",
}: AreaLineChartProps) {
  const formatValue = valueTextFor(unit);
  const [active, setActive] = useState<number | null>(null);

  const draw = useCallback(
    ({ context, width, height, palette, font }: Paint) => {
      const plot = plotFor(width, height);
      const max = Math.max(...points.map((point) => point.value), 0);
      const scale = niceScale(0, max, 4, unit === "count");
      const stroke = palette[tone] ?? palette.primary;

      for (const tick of scale.ticks) {
        const y = yOf(tick, scale, plot);
        const isZero = tick === 0;
        hairline(
          context,
          plot.x,
          plot.x + plot.width,
          y,
          isZero ? palette.zero : palette.grid,
          !isZero,
        );
        label(context, formatValue(tick), plot.x - 8, y, {
          color: palette.muted,
          font,
          size: 11,
          align: "right",
        });
      }

      const coords = linePoints(
        points.map((point) => point.value),
        scale,
        plot,
      );
      if (coords.length === 0) return;

      const baseline = yOf(0, scale, plot);

      // Flat translucent area fill beneath the line.
      if (coords.length > 1) {
        context.save();
        context.fillStyle = stroke;
        context.globalAlpha = 0.14;
        context.beginPath();
        context.moveTo(coords[0].x, baseline);
        for (const pt of coords) context.lineTo(pt.x, pt.y);
        context.lineTo(coords[coords.length - 1].x, baseline);
        context.closePath();
        context.fill();
        context.restore();
      }

      // Vertical hover crosshair behind the line.
      if (active !== null && coords[active]) {
        const x = Math.round(coords[active].x) + 0.5;
        context.save();
        context.strokeStyle = palette.zero;
        context.lineWidth = 1;
        context.setLineDash([3, 3]);
        context.beginPath();
        context.moveTo(x, plot.y);
        context.lineTo(x, baseline);
        context.stroke();
        context.restore();
      }

      // Main trend polyline.
      if (coords.length > 1) {
        context.save();
        context.strokeStyle = stroke;
        context.lineWidth = 2.5;
        context.lineJoin = "round";
        context.lineCap = "round";
        context.beginPath();
        context.moveTo(coords[0].x, coords[0].y);
        for (let i = 1; i < coords.length; i += 1) {
          context.lineTo(coords[i].x, coords[i].y);
        }
        context.stroke();
        context.restore();
      }

      // Highlight dots on non-zero points and on the active point.
      coords.forEach((pt, index) => {
        const isActive = active === index;
        if (!isActive && pt.value <= 0 && coords.length > 14) return;
        context.save();
        context.fillStyle = stroke;
        context.beginPath();
        context.arc(pt.x, pt.y, isActive ? 5.5 : 3.2, 0, Math.PI * 2);
        context.fill();
        if (isActive) {
          context.strokeStyle = palette.highlight;
          context.lineWidth = 2;
          context.stroke();
        }
        context.restore();

        if (isActive) {
          label(context, formatValue(pt.value), pt.x, pt.y - 13, {
            color: palette.ink,
            font,
            size: 11,
            weight: 600,
            align: "center",
          });
        }
      });

      const stride = labelStride(points.length, plot.width, LABEL_WIDTH);
      coords.forEach((pt, index) => {
        if (index % stride !== 0) return;
        label(context, points[index].label, pt.x, plot.y + plot.height + 15, {
          color: active === index ? palette.ink : palette.muted,
          font,
          size: 11,
          weight: active === index ? 600 : 400,
          align: "center",
        });
      });
    },
    [points, active, formatValue, unit, tone],
  );

  const { wrapperRef, canvasRef } = useCanvas(draw);

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const x = event.clientX - canvas.getBoundingClientRect().left;
    setActive(
      nearestIndex(
        x,
        points.length,
        plotFor(canvas.clientWidth, canvas.clientHeight),
      ),
    );
  }

  const shown = points[active ?? points.length - 1];

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="relative h-56 w-full sm:h-64"
      >
        <Swatches />
        <canvas
          ref={canvasRef}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerMove}
          onPointerLeave={() => setActive(null)}
          className="absolute inset-0 size-full cursor-pointer touch-pan-y"
        />
      </div>
      {shown ? (
        <p
          aria-hidden="true"
          className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"
        >
          <span className={`size-2 shrink-0 rounded-full ${TONE_DOT[tone]}`} />
          <span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {shown.title}
            </span>
            {` · ${seriesLabel} ${formatValue(shown.value)}`}
          </span>
        </p>
      ) : null}
      <div className="sr-only">
        <table>
          <caption>{description}</caption>
          <tbody>
            {points.map((point) => (
              <tr key={point.key}>
                <th scope="row">{point.title}</th>
                <td>{formatValue(point.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
