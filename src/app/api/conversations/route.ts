import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { requireAuth } from '@/lib/require-auth';

export const dynamic = 'force-dynamic';

// GET /api/conversations?botId=...            -> list conversations for a bot
// GET /api/conversations?conversationId=...   -> full transcript for one conversation
// Both dashboard-only.
export async function GET(req: Request) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId');
  const conversationId = searchParams.get('conversationId');

  if (conversationId) {
    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .single();

    if (convError || !conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    const { data: messages, error: msgError } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (msgError) {
      return NextResponse.json({ error: msgError.message }, { status: 500 });
    }

    return NextResponse.json({ conversation, messages }, { status: 200 });
  }

  if (!botId) {
    return NextResponse.json({ error: 'botId or conversationId is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('conversations')
    .select('id, session_id, visitor_name, visitor_email, visitor_phone, started_at, last_message_at, should_persist, ended_at, last_page_url')
    .eq('bot_id', botId)
    .eq('should_persist', true)
    .order('last_message_at', { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ conversations: data }, { status: 200 });
}