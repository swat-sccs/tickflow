import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

// Optional site-wide password gate until real sign-in exists.
// Disabled unless BOTH BASIC_AUTH_USER and BASIC_AUTH_PASSWORD are set,
// so existing deployments behave exactly as before.

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function safeEqual(a: string, b: string) {
  // Compare fixed-length digests so timing does not leak length or content.
  return timingSafeEqual(digest(a), digest(b));
}

function isAuthorized(header: string | null, user: string, password: string) {
  if (!header?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  } catch {
    return false;
  }
  const sep = decoded.indexOf(":");
  if (sep === -1) return false;
  const userOk = safeEqual(decoded.slice(0, sep), user);
  const passwordOk = safeEqual(decoded.slice(sep + 1), password);
  return userOk && passwordOk;
}

export function proxy(request: NextRequest) {
  const user = process.env.BASIC_AUTH_USER;
  const password = process.env.BASIC_AUTH_PASSWORD;
  if (!user || !password) return NextResponse.next();

  if (isAuthorized(request.headers.get("authorization"), user, password)) {
    return NextResponse.next();
  }
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="tickflow", charset="UTF-8"' },
  });
}

export const config = {
  // Static build assets carry no data; everything else (pages, API routes,
  // server actions) goes through the gate.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
