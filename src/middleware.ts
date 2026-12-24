import { NextResponse, NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { securityHeaders } from "./lib/csp";

const intlMiddleware = createMiddleware(routing);

function isInternationalized(pathname: string) {
  return !/^\/(api|admin|_next|_vercel)(\/|$)/.test(pathname) && !pathname.includes(".");
}

export default function middleware(request: NextRequest) {
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const dev = process.env.NODE_ENV !== "production";
  const headers = securityHeaders(nonce, dev);

  let response: NextResponse;
  const pathname = request.nextUrl.pathname;
  if (isInternationalized(pathname)) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("x-pathname", pathname);
    response = intlMiddleware(
      new NextRequest(request.nextUrl, { headers: requestHeaders }),
    ) as NextResponse;
  } else {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("x-pathname", pathname);
    response = NextResponse.next({ request: { headers: requestHeaders } });
  }

  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|woff2?|css|js|txt|xml)$).*)"],
};
