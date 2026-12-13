"use client";

import { BLOG_CATEGORIES } from "@/constants/blogCategories";

interface BlogCategoryFilterProps {
  active: string | null;
  counts: Record<string, number>;
  total: number;
  onChange: (value: string | null) => void;
}

const chip =
  "shrink-0 rounded-full border px-5 py-2.5 text-[14px] leading-[120%] transition-colors duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brown";

export default function BlogCategoryFilter({
  active,
  counts,
  total,
  onChange,
}: BlogCategoryFilterProps) {
  const options = [
    { value: null, label: "Alle artikler", count: total },
    ...BLOG_CATEGORIES.filter((c) => counts[c.value]).map((c) => ({
      value: c.value as string | null,
      label: c.label,
      count: counts[c.value],
    })),
  ];

  return (
    <nav aria-label="Filtrer artikler efter emne" className="mb-8 lg:mb-12">
      <ul className="flex gap-2.5 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {options.map((option) => {
          const isActive = option.value === active;
          return (
            <li key={option.label}>
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange(option.value)}
                className={`${chip} ${isActive ? "bg-black text-beige border-black" : "bg-transparent text-black border-black/30 hover:border-black"}`}
              >
                {option.label}
                <span className="ml-1.5 opacity-60">{option.count}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
