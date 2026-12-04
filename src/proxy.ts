import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // The demo portal uses fictional data only and needs no session (see src/lib/portal-demo.ts).
  if (pathname === "/portal/demo") {
    return NextResponse.next();
  }

  const { response, user } = await updateSession(request);

  if (pathname === "/portal/login") {
    if (user) {
      return NextResponse.redirect(new URL("/portal", request.url));
    }

    return response;
  }

  if (!user) {
    const loginUrl = new URL("/portal/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/portal/:path*"],
};
