import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

// GET: Fetch all projects/bots
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('bots')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
    }

    // Map database fields to camelCase
    const projects = data.map((b) => ({
      botId: b.id,
      botName: b.bot_name,
      welcomeMessage: b.welcome_message,
      botActive: b.bot_active,
      createdAt: b.created_at,
    }));

    return NextResponse.json({ projects }, { status: 200, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders() });
  }
}

// POST: Create a new project
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const botName = body.botName || 'New Chatbot';

    // Generate unique Bot ID
    const newBotId = `bot_${Date.now()}`;

    const { data, error } = await supabase
      .from('bots')
      .insert({
        id: newBotId,
        bot_name: botName,
        welcome_message: 'Hello! How can I help you today?',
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
