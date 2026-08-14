import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';

/**
 * Call at the top of any API route that should only be reachable
 * from the authenticated dashboard. Returns null if the request has
 * a valid Supabase Auth session, or a 401 NextResponse if not.
 */
export async function requireAuth(): Promise<NextResponse | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (!user) {
    // Logged server-side only (visible in Vercel's Runtime Logs), never
    // sent to the client — this is what actually tells us WHY auth failed
    // (missing cookie, expired session, invalid API key, etc.) instead of
    // just "Unauthorized" with no context.
    console.error('requireAuth: no valid session.', {
      errorMessage: error?.message,
      errorStatus: error?.status,
      errorName: error?.name,
    });
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return null;
}