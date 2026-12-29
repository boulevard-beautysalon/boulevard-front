"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ComponentProps } from "react";
import type ContactFormModalType from "./ContactFormModal";

const ContactFormModal = dynamic(() => import("./ContactFormModal"), { ssr: false });

/**
 * The contact form brings a phone-number library and country flags with it.
 * They load when a visitor first opens the form, not on every page view.
 */
export default function LazyContactFormModal(
  props: ComponentProps<typeof ContactFormModalType>,
) {
  const [wasOpened, setWasOpened] = useState(false);
  const [isReady, setIsReady] = useState(false);
  if (props.isModalShown && !wasOpened) setWasOpened(true);

  // Mount closed first, so the opening transition still plays.
  useEffect(() => {
    if (!wasOpened) return;
    let frame = 0;
    void import("./ContactFormModal").then(() => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setIsReady(true));
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [wasOpened]);

  if (!wasOpened) return null;
  return <ContactFormModal {...props} isModalShown={props.isModalShown && isReady} />;
}
