"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const LightboxView = dynamic(() => import("./LightboxView"), { ssr: false });

export type AppLightboxSlide = {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
};

export type AppLightboxProps = {
  open: boolean;
  index: number;
  slides: AppLightboxSlide[];
  onClose: () => void;
  onIndexChange?: (index: number) => void;
};

/** Loads the full-screen viewer only when a visitor opens a photo for the first time. */
export default function AppLightbox(props: AppLightboxProps) {
  const [wasOpened, setWasOpened] = useState(props.open);
  if (props.open && !wasOpened) setWasOpened(true);

  return wasOpened ? <LightboxView {...props} /> : null;
}
