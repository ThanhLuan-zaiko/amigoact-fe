import { panel } from "@/app/_components/ui";

const BLOCK = "animate-pulse rounded-md bg-slate-200 dark:bg-slate-800";

// Placeholders that keep the page in shape while platform data loads.
export function TileSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, index) => `tile-${index}`).map(
        (key) => (
          <div key={key} className={`${panel} flex items-center gap-3 p-4`}>
            <div className={`${BLOCK} h-10 w-10`} />
            <div className="flex flex-1 flex-col gap-2">
              <div className={`${BLOCK} h-3 w-24`} />
              <div className={`${BLOCK} h-5 w-12`} />
            </div>
          </div>
        ),
      )}
    </div>
  );
}

export function RowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div
      className={`${panel} divide-y divide-slate-200 dark:divide-slate-800`}
      aria-hidden="true"
    >
      {Array.from({ length: rows }, (_, index) => `row-${index}`).map((key) => (
        <div key={key} className="flex flex-col gap-2 p-4">
          <div className={`${BLOCK} h-4 w-1/3`} />
          <div className={`${BLOCK} h-3 w-2/3`} />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <output className="flex flex-col gap-6" aria-label="Đang tải">
      <TileSkeleton />
      <RowsSkeleton />
    </output>
  );
}
