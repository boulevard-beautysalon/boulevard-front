"use client";

import { useEffect, useId, useRef, useState } from "react";

import { BLOG_CATEGORIES } from "@/constants/blogCategories";
import { useT } from "@/i18n/LangProvider";

interface BlogCategoryFilterProps {
  active: string | null;
  counts: Record<string, number>;
  total: number;
  onChange: (value: string | null) => void;
}

type Option = { value: string | null; label: string; count: number };

/** Dropdown "Emne" filter for the blog list (single choice, keyboard accessible). */
export default function BlogCategoryFilter({
  active,
  counts,
  total,
  onChange,
}: BlogCategoryFilterProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const { t } = useT();

  const options: Option[] = [
    { value: null, label: t.blog.allArticles, count: total },
    ...BLOG_CATEGORIES.filter((c) => counts[c.value]).map((c) => ({
      value: c.value as string | null,
      label: t.blog.categories[c.value]?.label ?? c.label,
      count: counts[c.value],
    })),
  ];
  const current = options.find((o) => o.value === active) ?? options[0]!;

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) =>
      e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const select = (value: string | null) => {
    setOpen(false);
    if (value !== active) onChange(value);
  };

  return (
    <div className="mb-8 lg:mb-10 flex flex-wrap items-center justify-between gap-4">
      <p className="text-[14px] text-black/60">
        {current.count} {current.count === 1 ? t.blog.article : t.blog.articles}
      </p>
      <div ref={rootRef} className="relative w-full sm:w-[300px]">
        <span className="mb-1.5 block text-[12px] uppercase tracking-wide text-brown">
          {t.blog.topic}
        </span>
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 rounded-full border border-black/30 bg-transparent px-5 py-3 text-left text-[14px] leading-[120%] transition-colors hover:border-black focus:outline-none focus-visible:ring-2 focus-visible:ring-brown"
        >
          <span>
            {current.label}
            <span className="ml-1.5 opacity-60">{current.count}</span>
          </span>
          <span
            aria-hidden
            className={`text-[11px] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            ▾
          </span>
        </button>
        <ul
          id={listId}
          role="listbox"
          aria-label={t.blog.filterLabel}
          className={`absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-[18px] bg-beige p-2 shadow-[0_18px_40px_rgba(0,0,0,0.18)] transition duration-200 ease-out ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0 pointer-events-none"}`}
        >
          {options.map((option) => {
            const selected = option.value === active;
            return (
              <li key={option.label} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => select(option.value)}
                  className={`flex w-full items-center justify-between rounded-[12px] px-4 py-2.5 text-left text-[14px] transition-colors hover:bg-black hover:text-beige ${selected ? "bg-black/5 font-semibold" : ""}`}
                >
                  {option.label}
                  <span className="opacity-60">{option.count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
