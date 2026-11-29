import type { ChartTone } from "@/lib/chartText";

// Hidden elements whose text color a canvas chart reads with getComputedStyle.
// The classes stay literal strings here, so Tailwind generates them, and the dark:
// variants follow the theme class like every other element.
export const CHART_SWATCHES = {
  primary: "text-teal-700 dark:text-teal-400",
  secondary: "text-slate-400 dark:text-slate-500",
  teal: "text-teal-700 dark:text-teal-400",
  indigo: "text-indigo-600 dark:text-indigo-400",
  green: "text-green-600 dark:text-green-400",
  amber: "text-amber-500 dark:text-amber-400",
  sky: "text-sky-600 dark:text-sky-400",
  violet: "text-violet-600 dark:text-violet-400",
  rose: "text-rose-600 dark:text-rose-400",
  slate: "text-slate-400 dark:text-slate-500",
  grid: "text-slate-200 dark:text-slate-800",
  zero: "text-slate-300 dark:text-slate-700",
  ink: "text-slate-900 dark:text-slate-100",
  muted: "text-slate-500 dark:text-slate-400",
  track: "text-slate-200 dark:text-slate-800",
  highlight: "text-slate-100 dark:text-slate-800",
} as const;

export const TONE_DOT: Record<ChartTone, string> = {
  teal: "bg-teal-700 dark:bg-teal-400",
  indigo: "bg-indigo-600 dark:bg-indigo-400",
  green: "bg-green-600 dark:bg-green-400",
  amber: "bg-amber-500 dark:bg-amber-400",
  sky: "bg-sky-600 dark:bg-sky-400",
  violet: "bg-violet-600 dark:bg-violet-400",
  rose: "bg-rose-600 dark:bg-rose-400",
  slate: "bg-slate-400 dark:bg-slate-500",
};

export type SwatchName = keyof typeof CHART_SWATCHES;

export default function Swatches() {
  return (
    <>
      {Object.entries(CHART_SWATCHES).map(([name, className]) => (
        <span
          key={name}
          hidden
          aria-hidden="true"
          data-swatch={name}
          className={className}
        />
      ))}
    </>
  );
}
