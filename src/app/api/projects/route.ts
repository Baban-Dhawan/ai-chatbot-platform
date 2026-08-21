import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { requireAuth } from '@/lib/require-auth';

export const dynamic = 'force-dynamic';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

// GET: Fetch all projects/bots. Dashboard-only.
export async function GET() {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  try {
    const { data, error } = await supabase
      .from('bots')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
    }

    const projects = data.map((b) => ({
      botId: b.id,
      botName: b.bot_name,
      welcomeMessage: b.welcome_message,
      botActive: b.bot_active,
      createdAt: b.created_at,
      siteUrl: b.site_url,
    }));

    return NextResponse.json({ projects }, { status: 200, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders() });
  }
}

// POST: Create a new project. Dashboard-only.
export async function POST(req: Request) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json().catch(() => ({}));
    const botName = body.botName || 'New Chatbot';
    const siteUrl = body.siteUrl || null;

    const newBotId = `bot_${Date.now()}`;

    const { data, error } = await supabase
      .from('bots')
      .insert({
        id: newBotId,
        bot_name: botName,
        site_url: siteUrl,
        welcome_message:
          "Hi {name}! You're speaking with our AI Agent. I can help with most questions right away, but if I can't resolve it, I'll make sure to connect you to our support team.",
        quick_options: [],
        theme_color: '#4F46E5',
        text_color: '#1E293B',
        bg_color: '#FFFFFF',
        position: 'bottom-right',
        padding: '16',
        icon_padding: '12',
        custom_css: '',
        api_key: '',
        rate_limit: '20',
        session_timeout: '30',
        bot_active: true,
        ai_enabled: true,
        ai_provider: 'gemini',
      })
      .select()
      .single();

    if (error) {
      console.error('Project creation failed:', error);
      return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
    }

    return NextResponse.json({ success: true, botId: data.id }, { status: 201, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500, headers: corsHeaders() });
  }
}

// DELETE: Remove a project/bot. Dashboard-only.
// Was previously missing entirely, so the dashboard's delete button always failed.
export async function DELETE(req: Request) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  try {
    const { searchParams } = new URL(req.url);
    const botId = searchParams.get('botId');

    if (!botId) {
      return NextResponse.json({ error: 'Bot ID is required' }, { status: 400, headers: corsHeaders() });
    }

    const { error } = await supabase.from('bots').delete().eq('id', botId);

    if (error) {
      console.error('Project deletion failed:', error);
      return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
    }

    return NextResponse.json({ success: true }, { status: 200, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders() });
  }
}