import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Server-side Supabase client for use in Route Handlers and Server Components.
 * Reads/writes the user's Supabase Auth session via Next.js cookies.
 * This is separate from the service-role client in `lib/supabase.ts`,
 * which is used for business data (bots, products, leads) and is never
 * tied to a specific logged-in user.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component render, where cookies can't be
            // mutated. Safe to ignore — middleware.ts refreshes the session
            // on every request that needs it.
          }
        },
      },
    }
  );
}