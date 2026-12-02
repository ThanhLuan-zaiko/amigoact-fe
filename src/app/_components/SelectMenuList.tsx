import type { Ref } from "react";
import { FiCheck } from "react-icons/fi";
import { groupHeading, type SelectOption } from "@/lib/selectMenu";

type SelectMenuListProps = {
  // Ids are `${id}-list` and `${id}-option-${index}`, which the combobox button points at.
  id: string;
  buttonId: string;
  listRef: Ref<HTMLDivElement>;
  options: SelectOption[];
  value: string;
  highlight: number;
  open: boolean;
  up: boolean;
  onChoose: (index: number) => void;
  onPoint: (index: number) => void;
};

// A chosen option carries a teal tint, the pointed one a slate tint.
function optionTone(
  isSelected: boolean,
  isHighlighted: boolean,
  disabled?: boolean,
): string {
  if (disabled) {
    return "cursor-not-allowed text-slate-400 dark:text-slate-500";
  }
  if (isSelected) {
    return `cursor-pointer font-semibold text-teal-700 dark:text-teal-400 ${isHighlighted ? "bg-teal-100 dark:bg-teal-950/70" : "bg-teal-50 dark:bg-teal-950/40"}`;
  }
  return `cursor-pointer text-slate-700 dark:text-slate-200 ${isHighlighted ? "bg-slate-100 dark:bg-slate-800" : ""}`;
}

// The floating list of a SelectMenu. It stays in the page when closed (hidden), so its
// height can be measured before the menu opens.
export default function SelectMenuList({
  id,
  buttonId,
  listRef,
  options,
  value,
  highlight,
  open,
  up,
  onChoose,
  onPoint,
}: SelectMenuListProps) {
  const place = up ? "bottom-full mb-1" : "mt-1";
  const shown = open
    ? "visible translate-y-0 opacity-100"
    : `invisible opacity-0 ${up ? "translate-y-1" : "-translate-y-1"}`;
  return (
    <div
      ref={listRef}
      id={`${id}-list`}
      role="listbox"
      aria-labelledby={buttonId}
      className={`absolute z-20 max-h-60 w-max min-w-full max-w-[min(22rem,calc(100vw-2rem))] overflow-auto rounded-lg border border-slate-200 bg-white p-1 shadow-sm transition-[opacity,transform,visibility] duration-150 ease-out motion-reduce:transition-none dark:border-slate-700 dark:bg-slate-900 ${place} ${shown}`}
    >
      {options.map((option, index) => {
        const isSelected = option.value === value;
        const heading = groupHeading(options, index);
        return (
          <div key={option.value}>
            {heading ? (
              <div
                role="presentation"
                className="px-3 pt-2 pb-1 text-xs font-semibold text-slate-500 dark:text-slate-400"
              >
                {heading}
              </div>
            ) : null}
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: keys are handled on the combobox button. */}
            <div
              id={`${id}-option-${index}`}
              role="option"
              tabIndex={-1}
              aria-selected={isSelected}
              aria-disabled={option.disabled || undefined}
              onClick={() => onChoose(index)}
              onMouseEnter={() => onPoint(index)}
              className={`flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-100 ${optionTone(isSelected, index === highlight, option.disabled)}`}
            >
              <span className="truncate">{option.label}</span>
              {isSelected ? (
                <FiCheck aria-hidden="true" className="shrink-0" />
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
