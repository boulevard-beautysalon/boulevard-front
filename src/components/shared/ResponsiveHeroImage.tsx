import { getImageProps } from "next/image";
import { preload } from "react-dom";

interface ResponsiveHeroImageProps {
  mobileSrc: string;
  desktopSrc: string;
  alt: string;
  className?: string;
}

/**
 * Full-width hero photo with separate mobile and desktop versions.
 * Two <Image priority> tags make every phone download both; <picture> with
 * media-specific preloads fetches only the one that is shown.
 */
export default function ResponsiveHeroImage({
  mobileSrc,
  desktopSrc,
  alt,
  className = "",
}: ResponsiveHeroImageProps) {
  const common = { alt, fill: true, sizes: "100vw", loading: "eager", fetchPriority: "high" } as const;
  const { props: mobile } = getImageProps({ ...common, src: mobileSrc });
  const { props: desktop } = getImageProps({ ...common, src: desktopSrc });

  for (const [image, media] of [
    [mobile, "(max-width: 767px)"],
    [desktop, "(min-width: 768px)"],
  ] as const) {
    preload(image.src, {
      as: "image",
      imageSrcSet: image.srcSet,
      imageSizes: image.sizes,
      fetchPriority: "high",
      media,
    } as Parameters<typeof preload>[1]);
  }

  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes={desktop.sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- props (with alt) come from next/image */}
      <img {...mobile} className={className} />
    </picture>
  );
}
