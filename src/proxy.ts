import { NextRequest, NextResponse } from "next/server";
import { securityHeaders } from "@/lib/security-headers";
import { isShowcase } from "@/lib/showcase";

export function proxy(request: NextRequest) {
  if (isShowcase && /^\/(checkout|dev|media|certificates|api\/payments)(\/|$)/.test(request.nextUrl.pathname)) {
    return new NextResponse(null, { status: 404 });
  }
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const headers = securityHeaders({
    nonce,
    appOrigin: process.env.APP_ORIGIN ?? "",
    storageEndpoint: process.env.S3_ENDPOINT,
    dev: process.env.NODE_ENV === "development",
  });

  // Next.js reads the nonce from the request's policy and puts it on its own scripts.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", headers["Content-Security-Policy"]);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
