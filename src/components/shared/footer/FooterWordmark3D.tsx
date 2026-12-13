"use client";

import Image from "next/image";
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
  src: string;
  className: string;
  /** Follow the mouse with a 3D tilt (desktop wordmark only). */
  tiltWithMouse?: boolean;
}

/**
 * The big BOULEVARD wordmark in the footer: it flips up into place in 3D as the
 * footer scrolls into view, then tilts towards the cursor with a moving sheen.
 */
export default function FooterWordmark3D({
  src,
  className,
  tiltWithMouse = false,
}: FooterWordmark3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const flip = useTransform(scrollYProgress, [0, 1], [65, 0]);
  const lift = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [0.2, 1]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltY = useSpring(useTransform(mouseX, [-1, 1], [-14, 14]), {
    stiffness: 120,
    damping: 18,
  });
  const tiltX = useSpring(useTransform(mouseY, [-1, 1], [10, -10]), {
    stiffness: 120,
    damping: 18,
  });
  const rotateX = useTransform(() => flip.get() + tiltX.get());
  const sheenX = useTransform(mouseX, [-1, 1], [0, 100]);
  const sheen = useMotionTemplate`linear-gradient(105deg, transparent calc(${sheenX}% - 18%), rgba(255,255,255,0.35) ${sheenX}%, transparent calc(${sheenX}% + 18%))`;

  useEffect(() => {
    if (!tiltWithMouse || reduceMotion) return;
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
  }, [tiltWithMouse, reduceMotion, mouseX, mouseY]);

  if (reduceMotion) {
    return (
      <div className={className}>
        <Image src={src} alt="" fill sizes="100vw" className="object-cover" />
      </div>
    );
  }

  return (
    <div
      ref={ref}
      aria-hidden
      className={className}
      style={{ perspective: "900px" }}
    >
      <motion.div
        className="absolute inset-0 origin-bottom"
        style={{
          rotateX,
          rotateY: tiltWithMouse ? tiltY : 0,
          y: lift,
          opacity: fade,
          transformStyle: "preserve-3d",
        }}
      >
        <Image src={src} alt="" fill sizes="100vw" className="object-cover" />
        {tiltWithMouse && (
          <motion.div
            className="absolute inset-0 mix-blend-overlay pointer-events-none"
            style={{
              backgroundImage: sheen,
              WebkitMaskImage: `url(${src})`,
              maskImage: `url(${src})`,
              WebkitMaskSize: "100% 100%",
              maskSize: "100% 100%",
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
