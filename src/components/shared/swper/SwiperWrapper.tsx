"use client";
import "swiper/css";
import "swiper/css/effect-coverflow";

import {
  ReactNode,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { EffectCoverflow } from "swiper/modules";
import { Swiper } from "swiper/react";
import { SwiperOptions } from "swiper/types";
import type { Swiper as SwiperType } from "swiper";
import type { SwiperModule } from "swiper/types";
import ShevronIcon from "@/components/shared/icons/ShevronIcon";
import { twMerge } from "tailwind-merge";

interface SwiperWrapperProps {
  children: ReactNode;
  breakpoints: SwiperOptions["breakpoints"];
  swiperClassName: string;
  loop?: boolean;
  /** Безшовне «назад на перший» з останнього; стабільніше за `loop` при `slidesPerView: "auto"`. Не поєднується з `loop`. */
  rewind?: boolean;
  /**
   * Режим «triple buffer» зовні Swiper: дубльовані слайди + перецентрування.
   * Увімкніть разом із власною логікою в батьківському компоненті; тут лише навігація без блокування на краях.
   */
  infiniteSlideBuffer?: boolean;
  uniqueKey?: string;
  buttonsPosition?: "right" | "center" | "onSlides";
  component?: ReactNode;
  additionalModules?: SwiperModule[];
  additionalOptions?: Partial<SwiperOptions>;
  showNavigation?: boolean;
  buttonsClassName?: string;
  showCoverflowEffect?: boolean;
  centeredSlides?: boolean;
  onSwiper?: (swiper: SwiperType) => void;
  onSlideChange?: (swiper: SwiperType) => void;
}

const EMPTY_ADDITIONAL_OPTIONS: Partial<SwiperOptions> = {};

const EMPTY_COVERFLOW_EFFECT: NonNullable<SwiperOptions["coverflowEffect"]> =
  {};

const buttonsPositionClass = {
  right: "sm:justify-end sm:ml-auto",
  center: "justify-center",
  onSlides:
    "absolute bottom-20 left-0 right-0 z-50 w-full justify-between",
};

export default function SwiperWrapper({
  children,
  breakpoints,
  swiperClassName,
  loop = false,
  rewind = false,
  infiniteSlideBuffer = false,
  buttonsPosition = "center",
  uniqueKey,
  component,
  additionalModules = [],
  additionalOptions = EMPTY_ADDITIONAL_OPTIONS,
  showNavigation = true,
  buttonsClassName,
  showCoverflowEffect = false,
  centeredSlides = false,
  onSwiper,
  onSlideChange,
}: SwiperWrapperProps) {
  const effectiveLoop = infiniteSlideBuffer ? false : rewind ? false : loop;
  const effectiveRewind = infiniteSlideBuffer ? false : rewind;

  const swiperInstanceRef = useRef<SwiperType | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  /** Коли true — усі слайди вміщуються (watchOverflow); стрілки ховаємо самі, без класів Swiper. */
  const [isLocked, setIsLocked] = useState(false);

  /* Side arrows: the slider often runs past the right edge of the screen,
     so the right arrow is placed at the visible right edge. */
  const wrapRef = useRef<HTMLDivElement>(null);
  const [nextLeft, setNextLeft] = useState<number | null>(null);
  const sideArrows = buttonsPosition !== "onSlides";
  useEffect(() => {
    if (!sideArrows) return;
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const visibleRight = Math.min(rect.width, document.documentElement.clientWidth - rect.left);
      setNextLeft(Math.max(0, visibleRight - 12));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [sideArrows]);

  const sideArrowClass =
    "side-arrow absolute top-1/2 z-[30] size-11 lg:size-[52px] rounded-full flex items-center justify-center pointer-events-auto cursor-pointer transition duration-300 xl:hover:scale-105 disabled:opacity-0 disabled:pointer-events-none";

  const syncSlideState = (swiper: SwiperType) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
    setIsLocked(swiper.isLocked);
  };

  const handlePrevClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const s = swiperInstanceRef.current;
    if (
      !s ||
      (!infiniteSlideBuffer &&
        s.isBeginning &&
        !s.params.loop &&
        !s.params.rewind)
    )
      return;
    s.slidePrev();
  };

  const handleNextClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const s = swiperInstanceRef.current;
    if (
      !s ||
      (!infiniteSlideBuffer && s.isEnd && !s.params.loop && !s.params.rewind)
    )
      return;
    s.slideNext();
  };

  return (
    <>
      <div ref={wrapRef} className="relative">
      <Swiper
        key={`${uniqueKey}-swiper`}
        onSwiper={(swiper) => {
          swiperInstanceRef.current = swiper;
          syncSlideState(swiper);
          const sync = () => syncSlideState(swiper);
          swiper.on("lock", sync);
          swiper.on("unlock", sync);
          swiper.on("resize", sync);
          onSwiper?.(swiper);
        }}
        onSlideChange={(swiper) => {
          syncSlideState(swiper);
          onSlideChange?.(swiper);
        }}
        centeredSlides={centeredSlides}
        breakpoints={breakpoints}
        navigation={false}
        loop={effectiveLoop}
        rewind={effectiveRewind}
        speed={1000}
        coverflowEffect={
          showCoverflowEffect
            ? {
                rotate: 0,
                depth: 100,
                stretch: 0,
                modifier: 1,
                slideShadows: false,
              }
            : EMPTY_COVERFLOW_EFFECT
        }
        effect={showCoverflowEffect ? "coverflow" : ""}
        modules={[
          ...(showCoverflowEffect ? [EffectCoverflow] : []),
          ...additionalModules,
        ]}
        className={swiperClassName}
        {...additionalOptions}
      >
        {children}
      </Swiper>
      {sideArrows && showNavigation && !isLocked && (
        <>
          <button
            type="button"
            disabled={infiniteSlideBuffer ? false : isBeginning && !loop && !rewind}
            aria-label="Forrige slide"
            className={`${sideArrowClass} left-3 -translate-y-1/2`}
            onClick={handlePrevClick}
          >
            <ShevronIcon className="-rotate-90 mr-0.5 text-black" />
          </button>
          <button
            type="button"
            disabled={infiniteSlideBuffer ? false : isEnd && !loop && !rewind}
            aria-label="Næste slide"
            className={`${sideArrowClass} -translate-x-full -translate-y-1/2 ${nextLeft === null ? "right-3" : ""}`}
            style={nextLeft === null ? undefined : { left: nextLeft }}
            onClick={handleNextClick}
          >
            <ShevronIcon className="rotate-90 ml-0.5 text-black" />
          </button>
        </>
      )}
      </div>
      {sideArrows && component && (
        <div key={`${uniqueKey}-component`} className={twMerge("flex flex-col-reverse gap-10 mb-0.5", buttonsClassName)}>
          {component}
        </div>
      )}
      {!sideArrows && showNavigation && !isLocked && (
        <div
          key={`${uniqueKey}-buttons`}
          className={twMerge(
            `flex flex-col-reverse gap-10 mb-0.5`,
            buttonsClassName,
          )}
        >
          {component}
          <div
            className={`flex gap-3 items-center pointer-events-none ${buttonsPositionClass[buttonsPosition]}`}
          >
            <button
              type="button"
              disabled={
                infiniteSlideBuffer ? false : isBeginning && !loop && !rewind
              }
              aria-label="Forrige slide"
              className={twMerge(
                `custom-prev relative z-[30] group size-[54px] rounded-full flex items-center justify-center pointer-events-auto border border-black
             bg-white disabled:bg-white enabled:bg-black disabled:cursor-default enabled:cursor-pointer transition duration-300 xl:enabled:hover:opacity-80`,
                buttonsPosition === "onSlides"
                  ? "scale-60 border-transparent enabled:bg-white/10 enabled:shadow-[inset_0px_4px_12.6px_0px_rgba(255,255,255,0.25)] backdrop-blur-[10px]"
                  : "",
              )}
              onClick={handlePrevClick}
            >
              {buttonsPosition === "onSlides" ? (
                <div
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(270.67deg, #F2F2F2 -9.58%, #C7C7C7 103.45%)",
                    padding: "1px",
                    WebkitMask:
                      "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    WebkitMaskComposite: "xor",
                    maskComposite: "exclude",
                  }}
                />
              ) : null}
              <ShevronIcon className="relative z-[30] -rotate-90 group-enabled:text-white group-disabled:text-black mr-1 pointer-events-auto" />
            </button>
            <button
              type="button"
              disabled={infiniteSlideBuffer ? false : isEnd && !loop && !rewind}
              aria-label="Næste slide"
              className={twMerge(
                `custom-next relative z-[30] group size-[54px] rounded-full flex items-center justify-center pointer-events-auto border border-black
             bg-white disabled:bg-white enabled:bg-black disabled:cursor-default enabled:cursor-pointer transition duration-300 xl:enabled:hover:opacity-80`,
                buttonsPosition === "onSlides"
                  ? "scale-60 border-transparent enabled:bg-white/10 enabled:shadow-[inset_0px_4px_12.6px_0px_rgba(255,255,255,0.25)] backdrop-blur-[10px]"
                  : "",
              )}
              onClick={handleNextClick}
            >
              {buttonsPosition === "onSlides" ? (
                <div
                  className="absolute inset-0 rounded-full pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(270.67deg, #F2F2F2 -9.58%, #C7C7C7 103.45%)",
                    padding: "1px",
                    WebkitMask:
                      "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    WebkitMaskComposite: "xor",
                    maskComposite: "exclude",
                  }}
                />
              ) : null}
              <ShevronIcon className="rotate-90 group-enabled:text-white group-disabled:text-black ml-1 pointer-events-auto" />
            </button>
          </div>
        </div>
      )}
      {!sideArrows && !showNavigation && component && (
        <div key={`${uniqueKey}-component`}>{component}</div>
      )}
    </>
  );
}
