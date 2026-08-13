import { NextRequest, NextResponse } from "next/server";
import { decrypt, updateSession, COOKIE_NAMES } from "@/lib/auth";

// Login URLs for admin panel
const loginRoutes = ["/dashboard/login"];

// Protected route prefixes and their required roles + login redirect
const protectedPanels = [
  { prefix: "/dashboard", roles: ["admin"], loginUrl: "/dashboard/login", cookieName: COOKIE_NAMES.admin },
];

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // 1. Handle Root Path - Redirect to menu
  if (path === "/") {
    return NextResponse.redirect(new URL("/menu", req.nextUrl));
  }

  // 2. Handle Login Pages
  const normalizedPath = path.replace(/\/$/, "");
  if (loginRoutes.some((r) => normalizedPath === r)) {
    const currentPanel = protectedPanels.find(p => normalizedPath.startsWith(p.prefix));
    if (currentPanel) {
      const cookie = req.cookies.get(currentPanel.cookieName)?.value;
      if (cookie) {
        const session = await decrypt(cookie).catch(() => null);
        if (session && session.user.role === "admin") {
          return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
        }
      }
    }
    return NextResponse.next();
  }

  // 3. Handle Protected Panels (Admin only)
  const panel = protectedPanels.find((p) => path.startsWith(p.prefix));
  if (!panel) return NextResponse.next();

  // Decrypt session for THIS specific panel
  const cookie = req.cookies.get(panel.cookieName)?.value;
  const session = cookie ? await decrypt(cookie).catch(() => null) : null;

  // Not authenticated for this panel → redirect to its login
  if (!session) {
    const loginUrl = new URL(panel.loginUrl, req.nextUrl);
    return NextResponse.redirect(loginUrl);
  }

  // Final role verification
  const role = session.user.role as string;
  if (!panel.roles.includes(role)) {
    return NextResponse.redirect(new URL("/menu", req.nextUrl));
  }

  return (await updateSession(req)) || NextResponse.next();
}

// Routes Middleware should not run on
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};


