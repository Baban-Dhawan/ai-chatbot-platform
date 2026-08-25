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

export async function POST(req: Request) {
  try {
    const {
      botId,
      sessionId,
      messageType, // 'option' | 'contact_form' | 'support_message'
      content,
      pageUrl,
      visitorName,
      visitorEmail,
      visitorPhone,
    } = await req.json();

    if (!botId || !sessionId || !messageType || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400, headers: corsHeaders() }
      );
    }

    const { data: existing } = await supabase
      .from('conversations')
      .select('id, visitor_name, visitor_email, visitor_phone')
      .eq('bot_id', botId)
      .eq('session_id', sessionId)
      .maybeSingle();

    let conversationId: string;

    if (existing) {
      conversationId = existing.id;

      const updates: Record<string, unknown> = {
        last_message_at: new Date().toISOString(),
      };

      if (pageUrl) updates.last_page_url = pageUrl;
      if (visitorName && !existing.visitor_name) updates.visitor_name = visitorName;
      if (visitorEmail && !existing.visitor_email) updates.visitor_email = visitorEmail;
      if (visitorPhone && !existing.visitor_phone) updates.visitor_phone = visitorPhone;

      await supabase.from('conversations').update(updates).eq('id', conversationId);
    } else {
      const { data: created, error: createError } = await supabase
        .from('conversations')
        .insert({
          bot_id: botId,
          session_id: sessionId,
          visitor_name: visitorName || null,
          visitor_email: visitorEmail || null,
          visitor_phone: visitorPhone || null,
          last_page_url: pageUrl || null,
        })
        .select('id')
        .single();

      if (createError || !created) throw createError;
      conversationId = created.id;
    }

    await supabase.from('messages').insert({
      conversation_id: conversationId,
      role: 'user',
      content,
      message_type: messageType,
      page_url: pageUrl || null,
    });

    return NextResponse.json({ ok: true }, { headers: corsHeaders() });
  } catch (err) {
    console.error('Log event error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders() });
  }
}