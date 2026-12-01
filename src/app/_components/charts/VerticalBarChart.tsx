"use client";

import { type PointerEvent, useCallback, useState } from "react";
import { indexAt, niceScale, plotBox, yOf } from "@/lib/chartGeometry";
import { type ChartTone, type ChartUnit, valueTextFor } from "@/lib/chartText";
import { fillBar, fitText, hairline, label } from "./draw";
import Swatches from "./Swatches";
import { type Paint, useCanvas } from "./useCanvas";

export type VerticalBarItem = {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
};

type VerticalBarChartProps = {
  items: VerticalBarItem[];
  description: string;
  unit?: ChartUnit;
};

const PADDING = { top: 24, right: 8, bottom: 28, left: 40 };
const MAX_BAR = 48;

function plotFor(width: number, height: number) {
  return plotBox(width, height, PADDING);
}

// Multi-color vertical category bars on Canvas 2D with value labels above each bar.
export default function VerticalBarChart({
  items,
  description,
  unit = "count",
}: VerticalBarChartProps) {
  const formatValue = valueTextFor(unit);
  const [active, setActive] = useState<number | null>(null);

  const draw = useCallback(
    ({ context, width, height, palette, font }: Paint) => {
      const plot = plotFor(width, height);
      const max = Math.max(...items.map((item) => item.value), 0);
      const scale = niceScale(0, max, 4, unit === "count");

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

      if (items.length === 0) return;
      const slot = plot.width / items.length;
      const barWidth = Math.min(slot * 0.56, MAX_BAR);
      const baseline = yOf(0, scale, plot);

      if (active !== null) {
        context.save();
        context.fillStyle = palette.highlight;
        context.beginPath();
        context.roundRect(
          plot.x + active * slot + 2,
          plot.y,
          Math.max(slot - 4, 0),
          plot.height,
          6,
        );
        context.fill();
        context.restore();
      }

      items.forEach((item, index) => {
        const isActive = active === index;
        const center = plot.x + index * slot + slot / 2;
        const top = yOf(Math.max(item.value, 0), scale, plot);
        const rawHeight = baseline - top;
        const barHeight = item.value > 0 ? Math.max(rawHeight, 4) : 0;
        const barY = baseline - barHeight;
        const color = palette[item.tone] ?? palette.primary;

        context.save();
        context.globalAlpha = active !== null && !isActive ? 0.45 : 1;
        fillBar(
          context,
          {
            x: center - barWidth / 2,
            y: barY,
            width: barWidth,
            height: barHeight,
          },
          color,
          "bottom",
        );
        context.restore();

        label(context, formatValue(item.value), center, barY - 10, {
          color: isActive ? palette.ink : palette.muted,
          font,
          size: 12,
          weight: isActive ? 700 : 600,
          align: "center",
        });

        context.font = `${isActive ? 600 : 500} 12px ${font}`;
        const caption = fitText(context, item.label, Math.max(slot - 8, 24));
        label(context, caption, center, plot.y + plot.height + 16, {
          color: isActive ? palette.ink : palette.muted,
          font,
          size: 12,
          weight: isActive ? 600 : 500,
          align: "center",
        });
      });
    },
    [items, active, formatValue, unit],
  );

  const { wrapperRef, canvasRef } = useCanvas(draw);

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const x = event.clientX - canvas.getBoundingClientRect().left;
    setActive(
      indexAt(
        x,
        items.length,
        plotFor(canvas.clientWidth, canvas.clientHeight),
      ),
    );
  }

  return (
    <>
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="relative h-52 w-full sm:h-56"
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
            {items.map((item) => (
              <tr key={item.key}>
                <th scope="row">{item.label}</th>
                <td>{formatValue(item.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
