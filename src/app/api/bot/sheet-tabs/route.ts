import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/require-auth';
import { listSheetTitles } from '@/lib/google-sheets';

export const dynamic = 'force-dynamic';

// GET: Lists tab names from the shared "Site Automation" spreadsheet, so
// the dashboard's "Google Sheet Tab" dropdown only ever offers tabs that
// actually exist. Dashboard-only — requires a valid session.
export async function GET() {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  try {
    const tabs = await listSheetTitles();
    return NextResponse.json({ tabs });
  } catch (err: unknown) {
    console.error('List sheet tabs error:', err);
    const message = err instanceof Error ? err.message : 'Could not list Google Sheet tabs.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
