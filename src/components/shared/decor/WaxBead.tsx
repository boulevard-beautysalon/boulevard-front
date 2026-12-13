import { useId } from "react";
import { twMerge } from "tailwind-merge";

type Tone = "rose" | "pearl" | "honey";

const TONES: Record<Tone, [string, string, string]> = {
  // light, mid, edge – pearly hard-wax beads in the salon's palette
  rose: ["#f6e9e2", "#d4b3a5", "#9c7b6d"],
  pearl: ["#ffffff", "#dcd7d1", "#9f9891"],
  honey: ["#fbe8c8", "#dfb77e", "#a77a3f"],
};

/**
 * A glossy hard-wax bead (the granules that are melted for waxing).
 * Slightly irregular, like a real pellet. Used instead of plain dots/circles.
 */
export default function WaxBead({
  className = "",
  tone = "rose",
  shape = 0,
}: {
  className?: string;
  tone?: Tone;
  /** 0–2: three slightly different pellet outlines, so a cluster looks natural. */
  shape?: 0 | 1 | 2;
}) {
  const id = useId().replace(/:/g, "");
  const [light, mid, edge] = TONES[tone];
  const paths = [
    "M16 2.6c6.9-.2 13 4.9 13.4 12 .4 7.6-5.2 14-13 14.4C8.6 29.4 2.7 24 2.6 16.6 2.4 9 8.4 2.8 16 2.6Z",
    "M15.2 3c7.5-.6 13.6 4.6 13.9 11.6.3 7.8-5.6 13.9-13.6 14.3C8 29.3 2.9 23.7 2.9 16.3 2.9 9 8.2 3.6 15.2 3Z",
    "M16.5 2.9c7 .3 12.7 5.6 12.6 12.5-.1 7.5-6 13.6-13.4 13.6C8.2 29 3 23.6 3 16.4 3 8.6 9.3 2.6 16.5 2.9Z",
  ];
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={twMerge("shrink-0 drop-shadow-[0_3px_5px_rgba(60,40,30,0.25)]", className)}>
      <defs>
        <radialGradient id={`${id}b`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor={light} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={edge} />
        </radialGradient>
        <radialGradient id={`${id}h`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* pellets are slightly flattened, like a lentil */}
      <path d={paths[shape]} transform="translate(0 2.4) scale(1 0.85)" fill={`url(#${id}b)`} />
      {/* glossy highlight */}
      <ellipse cx="11.5" cy="10.5" rx="5.4" ry="2.9" transform="rotate(-22 11.5 10.5)" fill={`url(#${id}h)`} />
      <circle cx="10" cy="9.8" r="1.2" fill="#fff" fillOpacity="0.9" />
    </svg>
  );
}

/** Three beads in a small pile, used as a decorative accent. */
export function WaxBeadCluster({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={twMerge("relative inline-block w-9 h-7 shrink-0", className)}>
      <WaxBead shape={1} tone="pearl" className="absolute left-0 bottom-0 size-[55%]" />
      <WaxBead shape={0} className="absolute right-0 bottom-0 size-[62%]" />
      <WaxBead shape={2} tone="honey" className="absolute left-[24%] top-0 size-[50%]" />
    </span>
  );
}
