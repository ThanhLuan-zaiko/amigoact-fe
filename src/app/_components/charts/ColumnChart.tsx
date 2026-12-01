"use client";

import { type PointerEvent, useCallback, useState } from "react";
import { hoursText } from "@/lib/attendance";
import {
  columnLayout,
  indexAt,
  labelStride,
  niceScale,
  plotBox,
  stackExtent,
  yOf,
} from "@/lib/chartGeometry";
import { type ChartTone, type ChartUnit, valueTextFor } from "@/lib/chartText";
import { fillBar, hairline, label } from "./draw";
import Swatches, { TONE_DOT } from "./Swatches";
import { type Paint, useCanvas } from "./useCanvas";

export type ColumnPoint = {
  key: string;
  label: string;
  title: string;
  awarded: number;
  adjusted: number;
};

type ColumnChartProps = {
  points: ColumnPoint[];
  names: { awarded: string; adjusted?: string };
  // Names the chart for screen readers, which read the table instead of the canvas.
  description: string;
  // What a column counts. Hours by default; plain counts elsewhere.
  unit?: ChartUnit;
  tone?: ChartTone;
};

const PADDING = { top: 22, right: 8, bottom: 26, left: 40 };
const LABEL_WIDTH = 44;

function plotFor(width: number, height: number) {
  return plotBox(width, height, PADDING);
}

export default function ColumnChart({
  points,
  names,
  description,
  unit = "hours",
  tone = "teal",
}: ColumnChartProps) {
  const formatValue = valueTextFor(unit);
  const [active, setActive] = useState<number | null>(null);

  const draw = useCallback(
    ({ context, width, height, palette, font }: Paint) => {
      const plot = plotFor(width, height);
      const [low, high] = stackExtent(points);
      const scale = niceScale(low, high, 4, unit === "count");
      const barColor = palette[tone] ?? palette.primary;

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

      const columns = columnLayout(points, scale, plot);
      if (active !== null && points.length > 0) {
        const slot = plot.width / points.length;
        context.save();
        context.fillStyle = palette.highlight;
        context.beginPath();
        context.roundRect(plot.x + active * slot, plot.y, slot, plot.height, 4);
        context.fill();
        context.restore();
      }

      const stride = labelStride(points.length, plot.width, LABEL_WIDTH);
      columns.forEach((column, index) => {
        const isActive = active === index;
        context.save();
        context.globalAlpha = active !== null && !isActive ? 0.45 : 1;
        fillBar(context, column.awarded, barColor, "bottom");
        const below = points[index].adjusted < 0;
        fillBar(
          context,
          column.adjusted,
          palette.secondary,
          below ? "top" : "bottom",
        );
        context.restore();

        if (isActive) {
          const topY =
            points[index].adjusted > 0 && column.adjusted.height > 0
              ? column.adjusted.y
              : column.awarded.y;
          const total = points[index].awarded + points[index].adjusted;
          label(context, formatValue(total), column.center, topY - 10, {
            color: palette.ink,
            font,
            size: 11,
            weight: 600,
            align: "center",
          });
        }

        if (index % stride === 0) {
          label(
            context,
            points[index].label,
            column.center,
            plot.y + plot.height + 15,
            {
              color: isActive ? palette.ink : palette.muted,
              font,
              size: 11,
              weight: isActive ? 600 : 400,
              align: "center",
            },
          );
        }
      });
    },
    [points, active, formatValue, unit, tone],
  );

  const { wrapperRef, canvasRef } = useCanvas(draw);

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const x = event.clientX - canvas.getBoundingClientRect().left;
    setActive(
      indexAt(
        x,
        points.length,
        plotFor(canvas.clientWidth, canvas.clientHeight),
      ),
    );
  }

  const shown = points[active ?? points.length - 1];

  return (
    <div className="flex flex-col gap-3">
      {names.adjusted ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-2">
            <span className={`size-2.5 rounded-full ${TONE_DOT[tone]}`} />
            {names.awarded}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-slate-400 dark:bg-slate-500" />
            {names.adjusted}
          </span>
        </div>
      ) : null}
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
            {` · ${names.awarded} ${formatValue(shown.awarded)}`}
            {names.adjusted
              ? ` · ${names.adjusted} ${hoursText(shown.adjusted, { signed: true })}`
              : ""}
          </span>
        </p>
      ) : null}
      <div className="sr-only">
        <table>
          <caption>{description}</caption>
          <thead>
            <tr>
              <th scope="col">Kỳ</th>
              <th scope="col">{names.awarded}</th>
              {names.adjusted ? <th scope="col">{names.adjusted}</th> : null}
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.key}>
                <th scope="row">{point.title}</th>
                <td>{formatValue(point.awarded)}</td>
                {names.adjusted ? (
                  <td>{hoursText(point.adjusted, { signed: true })}</td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
