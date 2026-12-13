"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/i18n/LangProvider";
import MicIcon from "./MicIcon";
import { useSpeechSearch } from "./useSpeechSearch";

interface SearchFormProps {
  initialQuery?: string;
  /** Start listening as soon as the form opens (header mic button). */
  autoListen?: boolean;
  onDone?: () => void;
  className?: string;
}

/** Text + voice search. Sends the user to /search?q=… (or /en/search). */
export default function SearchForm({
  initialQuery = "",
  autoListen = false,
  onDone,
  className = "",
}: SearchFormProps) {
  const { t, lang, href } = useT();
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const startedRef = useRef(false);

  const go = (q: string) => {
    const value = q.trim();
    if (!value) return;
    onDone?.();
    router.push(`${href("/search")}?q=${encodeURIComponent(value)}`);
  };

  const speech = useSpeechSearch({
    lang: lang === "en" ? "en-GB" : "da-DK",
    onText: setQuery,
    onFinal: go,
  });

  const { supported, start } = speech;
  useEffect(() => {
    if (autoListen && supported && !startedRef.current) {
      startedRef.current = true;
      start();
    }
  }, [autoListen, supported, start]);

  return (
    <form
      role="search"
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        go(query);
      }}
    >
      <div className="flex items-stretch gap-2">
        <label className="sr-only" htmlFor="site-search">
          {t.search.title}
        </label>
        <input
          ref={inputRef}
          id="site-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={speech.listening ? t.search.listening : t.search.placeholder}
          autoComplete="off"
          className="min-w-0 flex-1 h-[52px] rounded-full border border-black/15 bg-white px-5 text-[15px] text-black placeholder:text-black/45 outline-none focus:border-black"
        />
        <button
          type="button"
          onClick={speech.listening ? speech.stop : speech.start}
          disabled={!speech.supported}
          aria-label={t.search.voice}
          aria-pressed={speech.listening}
          title={speech.supported ? t.search.voice : t.search.noVoice}
          className={`relative grid place-items-center size-[52px] shrink-0 rounded-full transition-colors disabled:opacity-40 ${
            speech.listening ? "bg-brown text-white" : "metal-silver text-black border border-white/70"
          }`}
        >
          {speech.listening && (
            <span className="absolute inset-0 rounded-full animate-ping bg-brown/30" />
          )}
          <MicIcon className="relative size-5" />
        </button>
        <button
          type="submit"
          className="hidden sm:block h-[52px] shrink-0 rounded-full bg-brown px-6 text-[14px] font-medium uppercase text-white xl:hover:opacity-90"
        >
          {t.search.submit}
        </button>
      </div>
      {speech.listening && (
        <p className="mt-3 text-[13px] opacity-80" aria-live="polite">
          {t.search.listening}
        </p>
      )}
    </form>
  );
}
