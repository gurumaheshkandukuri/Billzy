import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";

/**
 * Creates a Supabase client for use in Server Components, Server Actions, and Route Handlers.
 */
export async function createClient() {
  const cookieStore = await cookies();
  const headerStore = await headers();

  const forwardedProto = headerStore.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const origin = headerStore.get("origin") ?? headerStore.get("referer") ?? "";
  const isHttps =
    forwardedProto === "https" ||
    origin.startsWith("https://");

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, {
                ...options,
                secure: isHttps ? (options?.secure ?? true) : false,
              })
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored when proxy/middleware refreshes user sessions.
          }
        },
      },
    }
  );
}
