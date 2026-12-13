import { twMerge } from "tailwind-merge";

/** Round brushed-silver badge (replaces the old pink circle + stars images). */
export default function SilverBadge({
  text,
  className = "",
}: {
  text?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden={!text}
      className={twMerge(
        "metal-silver grid place-items-center shrink-0 size-[96px] lg:size-[116px] rounded-full shadow-[inset_0_2px_6px_rgba(255,255,255,0.7),inset_0_-6px_14px_rgba(0,0,0,0.18),0_10px_30px_rgba(0,0,0,0.12)]",
        className,
      )}
    >
      {text && (
        <span className="px-3 text-center font-evolenta text-[11px] sm:text-[16px] lg:text-[20px] leading-[110%] uppercase text-black">
          {text}
        </span>
      )}
    </div>
  );
}
