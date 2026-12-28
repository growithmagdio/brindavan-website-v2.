import { NextResponse, type NextRequest } from "next/server";

/* A quick gate only: every page and API route verifies the session cookie itself. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/portal/login" || pathname === "/portal/demo") return NextResponse.next();
  if (!request.cookies.get("__session")) {
    const loginUrl = new URL("/portal/login", request.url);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/portal/:path*"],
};
