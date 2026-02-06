"use client";

import { useEffect, useRef, useState } from "react";
import type { FilterOption } from "@/widgets/filter/ui/types";

type FilterDropdownProps = {
  label: string;
  value: string;
  options: FilterOption[] | string[];
  onChange: (value: string) => void;
};

export function FilterDropdown({ label, value, options, onChange }: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const normalizedOptions = options.map((option) =>
    typeof option === "string" ? { label: option, value: option } : option
  );

  const selectedLabel =
    normalizedOptions.find((option) => option.value === value)?.label ??
    normalizedOptions[0]?.label ??
    "Chọn";

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative flex flex-col gap-2" ref={containerRef}>
      <label className="text-xs font-bold text-white/50 uppercase tracking-wider">{label}</label>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-[#101010] px-3 py-2.5 text-sm text-white/90 shadow-inner shadow-black/20 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
      >
        <span className="truncate">{selectedLabel}</span>
        <span className="material-symbols-outlined text-base text-white/40">expand_more</span>
      </button>

      {open ? (
        <div className="absolute z-[120] mt-17 w-full rounded-xl border border-white/10 bg-[#141414] p-2 shadow-2xl shadow-black/40">
          <div className="max-h-64 overflow-y-auto custom-scrollbar">
            {normalizedOptions.map((option, index) => (
              <button
                key={`${option.value}-${index}`}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  option.value === value
                    ? "bg-primary/20 text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="truncate">{option.label}</span>
                {option.value === value ? (
                  <span className="material-symbols-outlined text-base text-primary">check</span>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
