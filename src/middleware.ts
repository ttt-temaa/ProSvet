import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const isDev = process.env.NODE_ENV !== "production";

const securityHeaders: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-DNS-Prefetch-Control": "off",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "X-Permitted-Cross-Domain-Policies": "none",
  "Content-Security-Policy": [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "frame-src 'self' https://yandex.ru https://yandex.com https://*.yandex.ru https://*.yandex.com",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://mc.yandex.ru https://mc.yandex.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self'${isDev ? " ws: wss:" : ""} https://mc.yandex.ru https://mc.yandex.com https://mc.yandex.md wss://mc.yandex.ru`,
    "media-src 'self'",
    "upgrade-insecure-requests",
  ].join("; "),
};

export function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/api/") && req.method === "TRACE") {
    return new NextResponse(null, { status: 405 });
  }

  const res = NextResponse.next();
  for (const [key, value] of Object.entries(securityHeaders)) {
    res.headers.set(key, value);
  }
  if (req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https") {
    res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|favicon.png|favicon.svg).*)"],
};
