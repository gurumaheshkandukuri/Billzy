import createMiddleware from "next-intl/middleware";
import { hasLocale } from "next-intl";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { updateSession } from "@/lib/supabase/proxy";

const handleI18nRouting = createMiddleware(routing);

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/billing",
  "/bills",
  "/products",
  "/customers",
  "/settings",
  "/onboarding",
] as const;

const AUTH_ROUTES = ["/login", "/register"] as const;

function extractLocaleAndPath(pathname: string): {
  locale: string;
  strippedPath: string;
} {
  const segments = pathname.split("/");
  const maybeLocale = segments[1] ?? "";

  if (hasLocale(routing.locales, maybeLocale)) {
    const rest = `/${segments.slice(2).join("/")}`;
    return {
      locale: maybeLocale,
      strippedPath: rest === "/" ? "/" : rest.replace(/\/+$/, ""),
    };
  }

  return {
    locale: routing.defaultLocale,
    strippedPath: pathname === "/" ? "/" : pathname.replace(/\/+$/, ""),
  };
}

function matchesPrefix(path: string, prefixes: readonly string[]): boolean {
  return prefixes.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/auth/callback")) {
    return NextResponse.next();
  }

  const i18nResponse = handleI18nRouting(request);

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return i18nResponse;
  }

  const { response: supabaseResponse, user } = await updateSession(request);
  const { locale, strippedPath } = extractLocaleAndPath(
    request.nextUrl.pathname
  );

  if (!user && matchesPrefix(strippedPath, PROTECTED_PREFIXES)) {
    const redirectResponse = NextResponse.redirect(
      new URL(`/${locale}/login`, request.url)
    );
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  if (user && matchesPrefix(strippedPath, AUTH_ROUTES)) {
    const redirectResponse = NextResponse.redirect(
      new URL(`/${locale}/dashboard`, request.url)
    );
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  supabaseResponse.cookies.getAll().forEach((cookie) => {
    i18nResponse.cookies.set(cookie);
  });

  return i18nResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
