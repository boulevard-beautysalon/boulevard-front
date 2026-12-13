"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/i18n/LangProvider";
import MicIcon from "./MicIcon";
import SearchForm from "./SearchForm";

/** Square mic button in the header (like zuhvala.com) that opens a search bar with voice input. */
export default function HeaderSearch({ className = "" }: { className?: string }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${t.search.open} / ${t.search.voice}`}
        title={t.search.voice}
        className={`grid place-items-center size-11 shrink-0 glass-shimmer metal-silver text-black border border-white/50 xl:hover:brightness-105 transition ${className}`}
      >
        <MicIcon className="size-5" />
      </button>
      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.search.title}
            className="fixed inset-0 z-[100] flex items-start justify-center bg-black/35 backdrop-blur-sm px-4 pt-[18vh]"
            onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
          >
            <div className="w-full max-w-[720px] rounded-[24px] bg-beige p-5 sm:p-8 text-black shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <p className="font-evolenta text-[22px] uppercase">{t.search.title}</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-[13px] uppercase opacity-70 xl:hover:opacity-100"
                >
                  {t.search.close} ✕
                </button>
              </div>
              <SearchForm autoListen onDone={() => setOpen(false)} />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
