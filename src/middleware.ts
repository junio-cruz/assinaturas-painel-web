import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "painel_session";
const ROLE_COOKIE = "painel_role";
const PUBLIC_PATHS = ["/login", "/signup"];
const ADMIN_PATHS = ["/dashboard", "/subscriptions", "/cobrancas", "/plans", "/chat"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const role = request.cookies.get(ROLE_COOKIE)?.value;

  if (!isPublic && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Área administrativa: customers são redirecionados ao portal deles.
  const isAdminPath = ADMIN_PATHS.some((p) => pathname.startsWith(p));
  if (isAdminPath && role === "Customer") {
    return NextResponse.redirect(new URL("/my-subscription", request.url));
  }

  if (isPublic && hasSession && pathname === "/login") {
    return NextResponse.redirect(new URL(role === "Customer" ? "/my-subscription" : "/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
