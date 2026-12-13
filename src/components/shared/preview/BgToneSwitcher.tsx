"use client";

import { useEffect, useState } from "react";

/** Background tones to compare on the preview (not shown on the live site). */
const TONES = [
  { id: "linen", label: "Linen", value: "#f4f1ec" },
  { id: "pearl", label: "Perle", value: "#f8f7f4" },
  { id: "greige", label: "Greige", value: "#ece6df" },
  { id: "sand", label: "Sand", value: "#efe7dc" },
  { id: "cool", label: "Lys grå", value: "#f1f1ef" },
] as const;

const KEY = "boulevard-bg-tone";

export default function BgToneSwitcher() {
  const [active, setActive] = useState<string>(TONES[0].id);

  useEffect(() => {
    const saved = window.localStorage.getItem(KEY);
    const tone = TONES.find((t) => t.id === saved);
    if (tone) {
      document.documentElement.style.setProperty("--site-bg", tone.value);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActive(tone.id);
    }
  }, []);

  const pick = (id: string, value: string) => {
    document.documentElement.style.setProperty("--site-bg", value);
    window.localStorage.setItem(KEY, id);
    setActive(id);
  };

  return (
    <div className="fixed left-3 bottom-3 z-[90] rounded-[14px] bg-white/90 p-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.18)] backdrop-blur text-[11px] text-black">
      <p className="mb-1.5 px-1 font-semibold uppercase tracking-wide opacity-60">
        Baggrund (kun preview)
      </p>
      <div className="flex gap-1.5">
        {TONES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => pick(t.id, t.value)}
            className={`flex flex-col items-center gap-1 rounded-[8px] px-1.5 py-1 ${active === t.id ? "ring-1 ring-black" : ""}`}
          >
            <span
              className="block size-7 rounded-full border border-black/15"
              style={{ background: t.value }}
            />
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
