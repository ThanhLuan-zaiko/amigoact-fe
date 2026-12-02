"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { FiChevronDown } from "react-icons/fi";
import {
  openingIndex,
  opensUpward,
  type SelectOption,
  stepIndex,
} from "@/lib/selectMenu";
import SelectMenuList from "./SelectMenuList";
import { clipBounds } from "./selectMenuDom";
import { fieldLabel, inputField } from "./ui";

type SelectMenuProps = {
  label: string;
  // Sent with the form when set. The menu is not a native field, so it needs a hidden input.
  name?: string;
  // Uncontrolled: the menu keeps the choice and a form reset puts this value back.
  defaultValue?: string;
  // Controlled: pass both. The menu then shows `value` and reports a pick through `onChange`.
  value?: string;
  onChange?: (value: string) => void;
  options: SelectOption[];
  className?: string;
  // Keeps the label for screen readers only, for a menu that sits in a toolbar.
  hideLabel?: boolean;
  // A small icon before the chosen text.
  icon?: ReactNode;
  // A shorter button, for crowded rows.
  compact?: boolean;
};

// Keyboard: arrows move, Enter or Space picks, Escape closes. Focus stays on the button.
export default function SelectMenu({
  label,
  name,
  defaultValue = "",
  value: controlled,
  onChange,
  options,
  className = "",
  hideLabel = false,
  icon,
  compact = false,
}: SelectMenuProps) {
  const id = useId();
  const buttonId = `${id}-button`;
  const listId = `${id}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [highlight, setHighlight] = useState(0);

  const value = controlled ?? own;
  const selected = options.find((option) => option.value === value);

  // A press outside the menu closes it, as a native select does.
  useEffect(() => {
    if (!open) {
      return;
    }
    function closeOnOutsidePress(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [open]);

  // A form reset (the form clears itself after a save) puts an uncontrolled menu back.
  useEffect(() => {
    const form = rootRef.current?.closest("form");
    const reset = () => setOwn(defaultValue);
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);

  // Keep the highlighted option in view while the arrows scroll a long list.
  useEffect(() => {
    if (open) {
      document
        .getElementById(`${id}-option-${highlight}`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [open, highlight, id]);

  function openMenu() {
    const button = buttonRef.current;
    if (button) {
      const box = button.getBoundingClientRect();
      const room = clipBounds(button);
      const height = (listRef.current?.offsetHeight ?? 0) + 8;
      setUp(opensUpward(room.bottom - box.bottom, box.top - room.top, height));
    }
    setHighlight(
      openingIndex(
        options,
        options.findIndex((option) => option.value === value),
      ),
    );
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option || option.disabled) {
      return;
    }
    setOwn(option.value);
    onChange?.(option.value);
    setOpen(false);
    // A mouse pick moves focus to the option, so hand it back to the button.
    buttonRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openMenu();
      }
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setHighlight((index) => stepIndex(options, index, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setHighlight((index) => stepIndex(options, index, -1));
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(highlight);
        break;
      case "Escape":
      case "Tab":
        setOpen(false);
        break;
    }
  }

  return (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <label htmlFor={buttonId} className={hideLabel ? "sr-only" : fieldLabel}>
        {label}
      </label>
      <div ref={rootRef} className="relative">
        <button
          ref={buttonRef}
          id={buttonId}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open ? `${id}-option-${highlight}` : undefined}
          onClick={(event) => {
            // Keyboard activation is handled in onKeyDown. Only mouse clicks reach here.
            if (event.detail === 0) {
              return;
            }
            if (open) {
              setOpen(false);
            } else {
              openMenu();
            }
          }}
          onKeyDown={onKeyDown}
          className={`${inputField} flex items-center gap-2 bg-white text-left hover:border-slate-400 dark:bg-slate-900 dark:hover:border-slate-500 ${compact ? "py-1.5" : ""} ${open ? "border-teal-700 dark:border-teal-400" : ""}`}
        >
          {icon ? (
            <span
              aria-hidden="true"
              className="shrink-0 text-slate-500 dark:text-slate-400"
            >
              {icon}
            </span>
          ) : null}
          <span className="min-w-0 flex-1 truncate">
            {selected?.label ?? ""}
          </span>
          <FiChevronDown
            aria-hidden="true"
            className={`shrink-0 text-slate-500 transition-transform duration-200 ease-out motion-reduce:transition-none dark:text-slate-400 ${open ? "rotate-180 text-teal-700 dark:text-teal-400" : ""}`}
          />
        </button>
        <SelectMenuList
          id={id}
          buttonId={buttonId}
          listRef={listRef}
          options={options}
          value={value}
          highlight={highlight}
          open={open}
          up={up}
          onChoose={choose}
          onPoint={setHighlight}
        />
        {name ? <input type="hidden" name={name} value={value} /> : null}
      </div>
    </div>
  );
}
