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
  /** Mobile: the word runs top-to-bottom along the right edge (as the old logo-mob image). */
  vertical?: boolean;
}

/** Dark brushed graphite: the silver gradient Christina liked, in dark tones for the light footer. */
const SILVER =
  "linear-gradient(100deg, #4a4542 0%, #1f1c1a 18%, #77716c 34%, #2a2624 48%, #5e5853 62%, #1d1a18 78%, #6a645f 100%)";

/**
 * The big silver BOULEVARD wordmark on the black footer band.
 * It flips up into place in 3D as the footer scrolls into view, then tilts
 * towards the cursor while a light sheen follows the mouse.
 * The text always fills the band width (font size in container units).
 */
export default function FooterWordmark3D({
  text,
  className = "",
  vertical = false,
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
        filter: "drop-shadow(0 1px 0 rgba(255,255,255,0.6)) drop-shadow(0 10px 22px rgba(30,25,20,0.18))",
      }}
    >
      {text}
    </span>
  );

  if (vertical) {
    // Box is tall and narrow; the word is laid out horizontally at the box height, then turned 90°.
    return (
      <div aria-hidden className={`relative ${className}`}>
        <div
          className="absolute top-0 left-full h-full [container-type:inline-size]"
          style={{ width: "var(--wm-length, 559px)", transformOrigin: "top left", transform: "rotate(90deg)" }}
        >
          {word}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      aria-hidden
      className={`[container-type:inline-size] ${vertical ? "" : "relative"} ${className}`}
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
    </div>
  );
}
