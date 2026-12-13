"use client";
import { useCallback, useSyncExternalStore } from "react";

// Reads the URL query without next/navigation's useSearchParams.
// useSearchParams makes a statically rendered page bail out to client-side
// rendering up to the nearest <Suspense>, so the blog list was missing from the
// raw HTML that crawlers and AI bots read. This hook renders with an empty query
// on the server (all posts, page 1) and picks up the real query after hydration.
const URL_CHANGE_EVENT = "boulevard:urlchange";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_CHANGE_EVENT, onChange);
  };
}

const getSnapshot = () => window.location.search;
const getServerSnapshot = () => "";

export function useUrlSearchParams() {
  const search = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const searchParams = new URLSearchParams(search);

  const pushQuery = useCallback((params: URLSearchParams) => {
    const query = params.toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
    window.history.pushState(window.history.state, "", url);
    window.dispatchEvent(new Event(URL_CHANGE_EVENT));
  }, []);

  return { searchParams, pushQuery };
}
