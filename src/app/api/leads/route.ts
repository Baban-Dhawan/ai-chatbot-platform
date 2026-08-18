import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { requireAuth } from '@/lib/require-auth';
import { checkRateLimit, getClientKey } from '@/lib/rate-limit';
import { sendLeadNotification, sendLeadConfirmation } from '@/lib/email';


// Same reasoning as api/projects/route.ts — this route reads cookies (in the
// authenticated GET/PATCH/DELETE handlers) and must never be statically cached.
export const dynamic = 'force-dynamic';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST: Public — called from the embedded widget when a visitor submits the
// lead capture form. No auth (any site embedding the widget can call this),
// but rate-limited and validated to prevent spam/garbage rows.
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const botId = typeof body.botId === 'string' ? body.botId : '';
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : null;
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : null;
    const sourceUrl = typeof body.sourceUrl === 'string' ? body.sourceUrl.slice(0, 500) : null;

    if (!botId || !name || !email) {
      return NextResponse.json(
        { error: 'botId, name, and email are required' },
        { status: 400, headers: corsHeaders() }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400, headers: corsHeaders() });
    }

    const { data: bot, error: botError } = await supabase
      .from('bots')
      .select('bot_name, lead_capture_enabled, notification_email')
      .eq('id', botId)
      .single();

    if (botError || !bot) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404, headers: corsHeaders() });
    }

    if (!bot.lead_capture_enabled) {
      return NextResponse.json(
        { error: 'Lead capture is not enabled for this bot' },
        { status: 403, headers: corsHeaders() }
      );
    }

    const clientKey = getClientKey(req);
    const { allowed } = await checkRateLimit(botId, `${clientKey}:lead`, 10);
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many submissions, please try again in a minute.' },
        { status: 429, headers: corsHeaders() }
      );
    }

    const { error: insertError } = await supabase.from('leads').insert({
      bot_id: botId,
      name,
      email,
      phone,
      message,
      source_url: sourceUrl,
      status: 'new',
    });

    if (insertError) {
      console.error('Lead insert failed:', insertError);
      return NextResponse.json({ error: 'Failed to save lead' }, { status: 500, headers: corsHeaders() });
    }

    // Fire-and-forget: don't make the visitor wait on email delivery, and
    // don't fail the lead submission if the email fails.
     const notifyTo = bot.notification_email || process.env.LEAD_NOTIFICATION_EMAIL;
    const leadInput = { botName: bot.bot_name || 'Chatbot', name, email, phone, message, sourceUrl };

    if (notifyTo) {
      sendLeadNotification(notifyTo, leadInput).catch((err) =>
        console.error('Lead notification error:', err)
      );
    }
    sendLeadConfirmation(leadInput).catch((err) => console.error('Lead confirmation error:', err));

    // BUG FIX: this handler previously fell through without returning a
    // response. The lead was already saved successfully above, but the
    // widget's fetch() received an empty/undefined body, so `res.ok` and
    // the JSON parse both behaved unpredictably and the visitor saw
    // "Could not submit — please try again" even though the lead existed
    // in the database (visible on the dashboard Leads page).
    return NextResponse.json({ success: true }, { status: 201, headers: corsHeaders() });
  } catch (err) {
    console.error('Lead capture error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders() });
  }
}

// GET: List leads for a bot. Dashboard-only.
export async function GET(req: Request) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId');

  if (!botId) {
    return NextResponse.json({ error: 'Bot ID is required' }, { status: 400, headers: corsHeaders() });
  }

  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .eq('bot_id', botId)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
  }

  return NextResponse.json({ leads: data }, { status: 200, headers: corsHeaders() });
}

// PATCH: Update a lead's status (new | contacted | converted). Dashboard-only.
export async function PATCH(req: Request) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const { leadId, status } = body;

    if (!leadId || !status) {
      return NextResponse.json({ error: 'leadId and status are required' }, { status: 400, headers: corsHeaders() });
    }

    if (!['new', 'contacted', 'converted'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400, headers: corsHeaders() });
    }

    const { error } = await supabase.from('leads').update({ status }).eq('id', leadId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
    }

    return NextResponse.json({ success: true }, { status: 200, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders() });
  }
}

// DELETE: Remove a lead. Dashboard-only.
export async function DELETE(req: Request) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { searchParams } = new URL(req.url);
  const leadId = searchParams.get('leadId');

  if (!leadId) {
    return NextResponse.json({ error: 'leadId is required' }, { status: 400, headers: corsHeaders() });
  }

  const { error } = await supabase.from('leads').delete().eq('id', leadId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
  }

  return NextResponse.json({ success: true }, { status: 200, headers: corsHeaders() });
}