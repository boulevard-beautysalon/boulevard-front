import WaxBead from "@/components/shared/decor/WaxBead";
import * as motion from "motion/react-client";
import { fadeInAnimation } from "@/utils/animationVariants";
import { twMerge } from "tailwind-merge";

interface DecorativeEllipsisProps {
  uniqueKey?: string;
  className?: string;
  delay?: number;
  staggerDelay?: number;
}

export default function DecorativeEllipsis({
  uniqueKey,
  className = "",
  delay = 0.4,
  staggerDelay = 0.2,
}: DecorativeEllipsisProps) {
  return (
    <div className={twMerge("flex gap-1.5 lg:gap-3", className)}>
      <motion.span
        key={`${uniqueKey}-1`}
        initial="hidden"
        whileInView="visible"
        exit="exit"
        viewport={{ once: true, amount: 0.1 }}
        variants={fadeInAnimation({ scale: 0.85, delay: delay })}
        className="block size-4 lg:size-5"
      >
        <WaxBead tone="pearl" shape={0} className="size-full" />
      </motion.span>
      <motion.span
        key={`${uniqueKey}-2`}
        initial="hidden"
        whileInView="visible"
        exit="exit"
        viewport={{ once: true, amount: 0.1 }}
        variants={fadeInAnimation({
          scale: 0.85,
          delay: delay + staggerDelay,
        })}
        className="block size-4 lg:size-5"
      >
        <WaxBead tone="rose" shape={1} className="size-full" />
      </motion.span>
      <motion.span
        key={`${uniqueKey}-3`}
        initial="hidden"
        whileInView="visible"
        exit="exit"
        viewport={{ once: true, amount: 0.1 }}
        variants={fadeInAnimation({
          scale: 0.85,
          delay: delay + staggerDelay * 2,
        })}
        className="block size-4 lg:size-5"
      >
        <WaxBead tone="honey" shape={2} className="size-full" />
      </motion.span>
    </div>
  );
}
