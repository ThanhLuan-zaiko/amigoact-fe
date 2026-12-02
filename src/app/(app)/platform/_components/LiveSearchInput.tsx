"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { FiLoader, FiSearch } from "react-icons/fi";
import { inputField } from "@/app/_components/ui";

// Results follow the typing: a short pause after each key (so one word is one
// request, not one per letter), then the list address updates in place. The
// field keeps focus because only the list below re-renders.
const PAUSE_MS = 200;

export default function LiveSearchInput({
  defaultValue,
  placeholder,
  label,
  className = "",
}: {
  defaultValue: string;
  placeholder: string;
  label: string;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(defaultValue);
  const [pending, startTransition] = useTransition();
  const typed = useRef(false);

  useEffect(() => {
    // Only typing searches; the first render already shows the right list.
    if (!typed.current) return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      const text = value.trim();
      if (text === (params.get("q") ?? "")) return;
      if (text) params.set("q", text.slice(0, 100));
      else params.delete("q");
      params.delete("page");
      startTransition(() => {
        router.replace(`${pathname}${params.size ? `?${params}` : ""}`, {
          scroll: false,
        });
      });
    }, PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [value, pathname, router, searchParams]);

  const Icon = pending ? FiLoader : FiSearch;
  return (
    <div className={`relative ${className}`}>
      <Icon
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400 ${
          pending ? "animate-spin" : ""
        }`}
      />
      <input
        type="search"
        name="q"
        value={value}
        onChange={(event) => {
          typed.current = true;
          setValue(event.currentTarget.value);
        }}
        aria-label={label}
        aria-busy={pending}
        placeholder={placeholder}
        autoComplete="off"
        className={`${inputField} w-full pl-9`}
      />
    </div>
  );
}
