import { NextResponse, type NextRequest } from "next/server";

/**
 * Danish is served at "/" (no prefix), English at "/en".
 * Internally every page lives under app/[lang], so un-prefixed paths are
 * rewritten to "/da/...". A public "/da/..." URL redirects to the clean one,
 * so each Danish page has exactly one URL.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    return NextResponse.next();
  }

  if (pathname === "/da" || pathname.startsWith("/da/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/da${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip API routes, the stats dashboard (/admin), Next internals and any file with an extension
  // (robots.txt, sitemap.xml, images, fonts, favicon…).
  matcher: ["/((?!api|admin|_next|.*\\..*).*)"],
};
