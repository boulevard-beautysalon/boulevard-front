"use client";

import { useEffect, useState } from "react";
import { useT } from "@/i18n/LangProvider";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * "Install app" button. Uses the browser's install prompt where it exists
 * (Chrome, Edge, Android); on iPhone/iPad it shows how to add the site to the
 * home screen. Hidden when the site already runs as an installed app.
 */
export default function InstallAppButton({ className = "" }: { className?: string }) {
  const { t } = useT();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [mode, setMode] = useState<"hidden" | "prompt" | "ios" | "manual" | "installed">("hidden");
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setMode("prompt");
    };
    const onInstalled = () => {
      setDeferred(null);
      setMode("installed");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    // Decide the initial mode after mount (browser-only checks).
    const id = window.setTimeout(() => {
      // Always offer the button (except inside the installed app). Browsers that
      // never fire beforeinstallprompt (Firefox, Safari on Mac, or Chrome when
      // the app is already installed) get a short how-to instead.
      if (standalone) setMode("hidden");
      else if (ios) setMode("ios");
      else setMode((m) => (m === "hidden" ? "manual" : m));
    }, 0);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (mode === "hidden") return null;

  if (mode === "installed") {
    return <p className={`text-[12px] uppercase tracking-[0.06em] opacity-70 ${className}`}>{t.footer.installedApp} ✓</p>;
  }

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={async () => {
          if (mode === "ios" || mode === "manual") {
            setShowHint((v) => !v);
            return;
          }
          if (!deferred) return;
          await deferred.prompt();
          const choice = await deferred.userChoice.catch(() => null);
          if (choice?.outcome === "accepted") setMode("installed");
          setDeferred(null);
        }}
        className="glass-shimmer inline-flex items-center justify-center gap-2 w-full h-[48px] rounded-full border border-[#1d1a18]/15 bg-white/70 px-5 text-[11px] lg:text-[12px] uppercase tracking-[0.06em] text-[#1d1a18] backdrop-blur transition-colors hover:bg-white cursor-pointer"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t.footer.installApp}
      </button>
      {showHint && (
        <p role="status" className="mt-2 rounded-[12px] bg-white px-4 py-3 text-[12px] leading-[140%] text-[#1d1a18] shadow-[0_10px_30px_rgba(29,26,24,0.12)]">
          {mode === "ios" ? t.footer.iosInstall : t.footer.desktopInstall}
        </p>
      )}
    </div>
  );
}
