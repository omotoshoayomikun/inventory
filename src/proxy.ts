import { NextRequest, NextResponse } from "next/server";

// 1. Explicitly define your public routes
const PUBLIC_ROUTES = ["/", "/login", "/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("session")?.value ?? null;
  
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  // Case 1: User is NOT logged in
  if (!accessToken) {
    // Allow them to stay if it is a public page
    if (isPublicRoute) {
      return NextResponse.next();
    }

    // Force sign-in if trying to access a protected page
    const loginUrl = new URL("/", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Case 2: User IS logged in
  if (accessToken) {
    // If they try to hit login/root pages, send them to the dashboard
    if (isPublicRoute) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // Inject cache headers for protected dashboard routes
  const response = NextResponse.next();
  response.headers.set('Cache-Control', 'no-store, max-age=0');
  return response;
}

// 2. Clear matcher to intercept everything except static assets
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
