"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import AppLightbox from "@/components/shared/lightbox/AppLightbox";
import ShevronIcon from "@/components/shared/icons/ShevronIcon";
import { useT } from "@/i18n/LangProvider";

export type ServiceGalleryImage = {
  key: string;
  thumb: string;
  full: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
};

interface ServiceGalleryProps {
  images: ServiceGalleryImage[];
  title: string;
}

/**
 * Swipeable photo strip (native scroll-snap: swipe on phones, scroll/drag on desktop)
 * with arrow buttons; a click opens a full-screen lightbox with zoom.
 */
export default function ServiceGallery({ images, title }: ServiceGalleryProps) {
  const { t } = useT();
  const trackRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateEdges = () => {
    const track = trackRef.current;
    if (!track) return;
    setAtStart(track.scrollLeft <= 4);
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 4);
  };

  if (!images.length) return null;

  const scrollBy = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: "smooth" });
  };

  /* Same look as the site's slider buttons (SwiperWrapper): black circle, white chevron, white when disabled. */
  /* Translucent silver arrows on the left/right of the photos. */
  const arrow =
    "side-arrow group absolute top-1/2 -translate-y-1/2 max-sm:top-auto max-sm:bottom-3 max-sm:translate-y-0 z-10 size-8 sm:size-11 lg:size-[52px] [&_svg]:max-sm:scale-75 rounded-full flex items-center justify-center cursor-pointer transition duration-300 xl:hover:scale-105 disabled:opacity-0 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brown";
  const chevron = "pointer-events-none text-black";

  return (
    <section aria-labelledby="galleri">
      <div className="mb-5 lg:mb-7 flex items-end justify-between gap-4">
        <h2
          id="galleri"
          className="font-evolenta text-[24px] lg:text-[36px] leading-[120%] font-normal uppercase"
        >
          {title}
        </h2>
      </div>
      <div className="relative">
      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label={t.service.prevImages}
            className={`${arrow} left-2 lg:left-3`}
            disabled={atStart}
            onClick={() => scrollBy(-1)}
          >
            <ShevronIcon decorative className={`${chevron} -rotate-90 mr-0.5`} />
          </button>
          <button
            type="button"
            aria-label={t.service.nextImages}
            className={`${arrow} right-2 lg:right-3`}
            disabled={atEnd}
            onClick={() => scrollBy(1)}
          >
            <ShevronIcon decorative className={`${chevron} rotate-90 ml-0.5`} />
          </button>
        </>
      )}
      <ul
        ref={trackRef}
        onScroll={updateEdges}
        className="-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-3 lg:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, i) => (
          <li
            key={image.key}
            className="snap-start shrink-0 w-[72%] sm:w-[44%] lg:w-[31%]"
          >
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                setOpen(true);
              }}
              aria-label={`${t.service.openImage}: ${image.alt}`}
              className="group relative block w-full aspect-[4/5] overflow-hidden rounded-[16px] bg-black/5 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-brown"
            >
              <Image
                src={image.thumb}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 300px, (min-width: 640px) 44vw, 72vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span
                aria-hidden
                className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-beige/90 text-black text-[16px] opacity-0 transition-opacity group-hover:opacity-100"
              >
                ⤢
              </span>
            </button>
            {image.caption && (
              <p className="mt-2 text-[13px] leading-[140%] text-black/70">
                {image.caption}
              </p>
            )}
          </li>
        ))}
      </ul>
      </div>
      <AppLightbox
        open={open}
        index={index}
        onClose={() => setOpen(false)}
        onIndexChange={setIndex}
        slides={images.map((image) => ({
          src: image.full,
          alt: image.alt,
          width: image.width,
          height: image.height,
        }))}
      />
    </section>
  );
}
