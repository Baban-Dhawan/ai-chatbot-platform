import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { requireAuth } from '@/lib/require-auth';

// See note in api/projects/route.ts — required for the same reason.
export const dynamic = 'force-dynamic';

// GET: Full bot configuration, including the AI provider API key.
// Dashboard-only — requires a valid session. The public /api/bot route
// (used by the embedded widget) never returns these sensitive fields.
export async function GET(req: Request) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId');

  if (!botId) {
    return NextResponse.json({ error: 'Bot ID is required' }, { status: 400 });
  }

  const { data, error } = await supabase.from('bots').select('*').eq('id', botId).single();

  if (error || !data) {
    return NextResponse.json({ error: 'Bot not found' }, { status: 404 });
  }

  const config = {
    botId: data.id,
    botName: data.bot_name,
    welcomeMessage: data.welcome_message,
    quickOptions: data.quick_options || [],
    themeColor: data.theme_color,
    textColor: data.text_color,
    bgColor: data.bg_color,
    position: data.position,
    padding: data.padding,
    iconPadding: data.icon_padding,
    customCss: data.custom_css,
    apiKey: data.api_key,
    rateLimit: data.rate_limit,
    sessionTimeout: data.session_timeout,
    botActive: data.bot_active,
    aiEnabled: data.ai_enabled,
    aiProvider: data.ai_provider,
    systemPrompt:
      data.system_prompt || 'You are a helpful customer support assistant. Answer concisely and politely.',
    leadCaptureEnabled: data.lead_capture_enabled,
    leadCapturePrompt: data.lead_capture_prompt,
    leadCaptureTriggerCount: data.lead_capture_trigger_count,
    notificationEmail: data.notification_email,
    preChatFormEnabled: data.pre_chat_form_enabled,
    logoUrl: data.logo_url,
    faviconUrl: data.favicon_url,
    siteUrl: data.site_url,
    sitemapUrl: data.sitemap_url,
    sheetTabName: data.sheet_tab_name,
    helpFaqs: data.help_faqs || [],
  };

  return NextResponse.json(config, { status: 200 });
}