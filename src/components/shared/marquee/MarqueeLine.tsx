"use client";
import Marquee from "react-fast-marquee";
// import * as motion from "motion/react-client";
// import { headerVariants } from "@/utils/animationVariants";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";
import WaxBead from "../decor/WaxBead";

interface MarqueeLineProps {
  variant?: "brown" | "black";
  className?: string;
}

export default function MarqueeLine({
  className = "",
  variant = "brown",
}: MarqueeLineProps) {
  return (
    <Marquee
      autoFill={true}
      speed={60}
      className={twMerge(
        clsx(
          `h-[48px] lg:h-[68px] font-evolenta text-[22px] lg:text-[30px] uppercase leading-none tracking-[0.06em] border-y border-white/10 ${
            variant === "brown" ? "bg-[#1d1a18]" : "bg-black"
          }`,
          className,
        ),
      )}
    >
      {[0, 1, 2].map((i) => (
        <span key={i} className="inline-flex items-center">
          <span className="silver-shine mx-4 lg:mx-7 pt-[0.08em]">Boulevard</span>
          <WaxBead tone="pearl" shape={(i % 3) as 0 | 1 | 2} className="size-3.5 lg:size-4" />
        </span>
      ))}
    </Marquee>
  );
}
