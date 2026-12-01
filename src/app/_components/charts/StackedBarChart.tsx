"use client";

import { type PointerEvent, useCallback, useMemo, useState } from "react";
import { segmentAt, stackedSegments } from "@/lib/chartGeometry";
import { type ChartTone, countText, percentText } from "@/lib/chartText";
import Swatches, { TONE_DOT } from "./Swatches";
import { type Paint, useCanvas } from "./useCanvas";

export type StackedItem = {
  key: string;
  label: string;
  value: number;
  tone: ChartTone;
};

export type StackedGroup = {
  key: string;
  title?: string;
  items: StackedItem[];
};

const BAR_HEIGHT = 16;
const GAP = 3;

function StackedBand({ group }: { group: StackedGroup }) {
  const [active, setActive] = useState<number | null>(null);
  const total = useMemo(
    () => group.items.reduce((sum, item) => sum + Math.max(item.value, 0), 0),
    [group.items],
  );

  const draw = useCallback(
    ({ context, width, height, palette }: Paint) => {
      const y = (height - BAR_HEIGHT) / 2;
      if (total <= 0) {
        context.fillStyle = palette.track;
        context.beginPath();
        context.roundRect(0, y, width, BAR_HEIGHT, BAR_HEIGHT / 2);
        context.fill();
        return;
      }
      const segments = stackedSegments(
        group.items.map((item) => item.value),
        width,
        GAP,
      );
      const visible = segments.filter((segment) => segment.width > 0);
      visible.forEach((segment, order) => {
        const isFirst = order === 0;
        const isLast = order === visible.length - 1;
        const isActive = active === segment.index;
        const leftR = isFirst ? BAR_HEIGHT / 2 : 3;
        const rightR = isLast ? BAR_HEIGHT / 2 : 3;
        const item = group.items[segment.index];

        context.save();
        context.globalAlpha = active !== null && !isActive ? 0.35 : 1;
        context.fillStyle = palette[item.tone] ?? palette.primary;
        context.beginPath();
        context.roundRect(segment.x, y, segment.width, BAR_HEIGHT, [
          leftR,
          rightR,
          rightR,
          leftR,
        ]);
        context.fill();
        context.restore();
      });
    },
    [group.items, total, active],
  );

  const { wrapperRef, canvasRef } = useCanvas(draw);

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (total <= 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const segments = stackedSegments(
      group.items.map((item) => item.value),
      rect.width,
      GAP,
    );
    setActive(segmentAt(x, segments));
  }

  return (
    <div className="flex flex-col gap-2.5">
      {group.title ? (
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {group.title}
          </span>
          <span className="text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
            Tổng {countText(total)}
          </span>
        </div>
      ) : null}
      <div ref={wrapperRef} aria-hidden="true" className="relative h-5 w-full">
        <Swatches />
        <canvas
          ref={canvasRef}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerMove}
          onPointerLeave={() => setActive(null)}
          className="absolute inset-0 size-full cursor-pointer"
        />
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
        {group.items.map((item, index) => {
          const isActive = active === index;
          return (
            <li
              key={item.key}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              className={`flex items-center gap-2 rounded-md px-1.5 py-0.5 text-sm transition-colors ${
                isActive ? "bg-slate-100 dark:bg-slate-800/70" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className={`size-2.5 shrink-0 rounded-full ${TONE_DOT[item.tone]}`}
              />
              <span className="text-slate-600 dark:text-slate-300">
                {item.label}
              </span>
              <span className="font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                {countText(item.value)}
              </span>
              <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {percentText(item.value, total)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// One or more 100% proportional segmented bars drawn on Canvas 2D.
export default function StackedBarChart({
  groups,
  description,
}: {
  groups: StackedGroup[];
  description: string;
}) {
  return (
    <div className="flex flex-col gap-5">
      {groups.map((group) => (
        <StackedBand key={group.key} group={group} />
      ))}
      <div className="sr-only">
        <table>
          <caption>{description}</caption>
          <tbody>
            {groups.flatMap((group) =>
              group.items.map((item) => (
                <tr key={`${group.key}-${item.key}`}>
                  <th scope="row">
                    {group.title ? `${group.title}: ${item.label}` : item.label}
                  </th>
                  <td>{countText(item.value)}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
