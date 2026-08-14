import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME, verifySessionValue } from '@/lib/auth';

/**
 * Call at the top of any API route that should only be reachable
 * from the authenticated dashboard. Returns null if the request is
 * authenticated, or a 401 NextResponse to return immediately if not.
 */
export async function requireAuth(): Promise<NextResponse | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const email = verifySessionValue(session);

  if (!email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return null;
}