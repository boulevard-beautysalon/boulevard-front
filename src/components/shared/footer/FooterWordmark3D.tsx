"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

interface FooterWordmark3DProps {
  /** The word shown, e.g. "Boulevard". */
  text: string;
  className?: string;
}

/** Brushed silver, like the BOULEVARD letters on the salon mirror. */
const SILVER =
  "linear-gradient(100deg, #ffffff 0%, #f1f0ee 18%, #c9c5c0 34%, #ffffff 48%, #d8d4cf 62%, #fbfaf9 78%, #cdc8c2 100%)";

/**
 * The big silver BOULEVARD wordmark on the black footer band.
 * It flips up into place in 3D as the footer scrolls into view, then tilts
 * towards the cursor while a light sheen follows the mouse.
 * The text always fills the band width (font size in container units).
 */
export default function FooterWordmark3D({
  text,
  className = "",
}: FooterWordmark3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 60%"],
  });
  const flip = useTransform(scrollYProgress, [0, 1], [55, 0]);
  const lift = useTransform(scrollYProgress, [0, 1], [40, 0]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [0.35, 1]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltY = useSpring(useTransform(mouseX, [-1, 1], [-10, 10]), {
    stiffness: 120,
    damping: 18,
  });
  const tiltX = useSpring(useTransform(mouseY, [-1, 1], [8, -8]), {
    stiffness: 120,
    damping: 18,
  });
  const rotateX = useTransform(() => flip.get() + tiltX.get());
  const sheenX = useSpring(useTransform(mouseX, [-1, 1], [0, 100]), {
    stiffness: 80,
    damping: 20,
  });
  const sheen = useMotionTemplate`linear-gradient(105deg, transparent calc(${sheenX}% - 14%), rgba(255,255,255,0.9) ${sheenX}%, transparent calc(${sheenX}% + 14%))`;

  useEffect(() => {
    if (reduceMotion) return;
    const footer = ref.current?.closest("footer");
    if (!footer) return;
    const onMove = (e: MouseEvent) => {
      const rect = footer.getBoundingClientRect();
      mouseX.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
      mouseY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const onLeave = () => {
      mouseX.set(0);
      mouseY.set(0);
    };
    footer.addEventListener("mousemove", onMove);
    footer.addEventListener("mouseleave", onLeave);
    return () => {
      footer.removeEventListener("mousemove", onMove);
      footer.removeEventListener("mouseleave", onLeave);
    };
  }, [reduceMotion, mouseX, mouseY]);

  const word = (
    <span
      className="block font-evolenta uppercase leading-none pt-[0.04em] whitespace-nowrap text-center bg-clip-text text-transparent [-webkit-background-clip:text]"
      style={{
        backgroundImage: SILVER,
        fontSize: "17cqw",
        filter: "drop-shadow(0 2px 1px rgba(90,75,60,0.35)) drop-shadow(0 10px 24px rgba(90,75,60,0.18))",
      }}
    >
      {text}
    </span>
  );

  return (
    <div
      ref={ref}
      aria-hidden
      className={`relative w-full [container-type:inline-size] ${className}`}
      style={{ perspective: "1100px" }}
    >
      {reduceMotion ? (
        word
      ) : (
        <motion.div
          className="relative origin-bottom"
          style={{
            rotateX,
            rotateY: tiltY,
            y: lift,
            opacity: fade,
            transformStyle: "preserve-3d",
          }}
        >
          {word}
          <motion.span
            className="pointer-events-none absolute inset-0 block font-evolenta uppercase leading-none pt-[0.04em] whitespace-nowrap text-center bg-clip-text text-transparent [-webkit-background-clip:text] mix-blend-screen"
            style={{ backgroundImage: sheen, fontSize: "17cqw" }}
          >
            {text}
          </motion.span>
        </motion.div>
      )}
      {/* soft floor reflection under the letters */}
      <div className="pointer-events-none mx-auto mt-2 h-6 w-[90%] rounded-[50%] bg-black/10 blur-xl" />
    </div>
  );
}
