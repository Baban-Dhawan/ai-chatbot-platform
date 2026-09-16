import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { requireAuth } from '@/lib/require-auth';

// See note in api/projects/route.ts — required because auth is checked via
// cookies() inside requireAuth(), which Next.js won't always detect through
// an imported function when deciding whether to statically cache this route.
export const dynamic = 'force-dynamic';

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

// GET: Public widget-facing bot configuration.
// Called from any website embedding the widget — NEVER include api_key here.
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const botId = searchParams.get('botId');

    if (!botId) {
      return NextResponse.json({ error: 'Bot ID is required' }, { status: 400, headers: corsHeaders() });
    }

    const { data, error } = await supabase
      .from('bots')
      .select(
        'id, bot_name, welcome_message, quick_options, theme_color, text_color, bg_color, position, padding, icon_padding, custom_css, session_timeout, bot_active, ai_enabled, lead_capture_enabled, lead_capture_prompt, lead_capture_trigger_count, pre_chat_form_enabled, logo_url'
      )
      .eq('id', botId)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404, headers: corsHeaders() });
    }

    // Map database snake_case columns back to camelCase properties for the widget.
    // Deliberately excludes api_key, ai_provider, rate_limit and system_prompt —
    // those are server-side only and never sent to the browser.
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
      sessionTimeout: data.session_timeout,
      botActive: data.bot_active,
      aiEnabled: data.ai_enabled,
      leadCaptureEnabled: data.lead_capture_enabled,
      leadCapturePrompt: data.lead_capture_prompt,
      leadCaptureTriggerCount: data.lead_capture_trigger_count,
      preChatFormEnabled: data.pre_chat_form_enabled,
      logoUrl: data.logo_url,
    };

    return NextResponse.json(config, { status: 200, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders() });
  }
}

// POST: Save or update bot configuration. Dashboard-only — requires a valid session.
export async function POST(req: Request) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const {
      botId,
      botName,
      welcomeMessage,
      quickOptions,
      themeColor,
      textColor,
      bgColor,
      position,
      padding,
      iconPadding,
      customCss,
      apiKey,
      rateLimit,
      sessionTimeout,
      botActive,
      aiEnabled,
      aiProvider,
      systemPrompt,
      leadCaptureEnabled,
      leadCapturePrompt,
      leadCaptureTriggerCount,
      notificationEmail,
      preChatFormEnabled,
      logoUrl,
      faviconUrl,
      siteUrl,
      sitemapUrl,
      sheetTabName,
      helpFaqs,
    } = body;

    if (!botId) {
      return NextResponse.json({ error: 'Bot ID is required' }, { status: 400, headers: corsHeaders() });
    }

    const { data, error } = await supabase
      .from('bots')
      .upsert(
        {
          id: botId,
          bot_name: botName,
          welcome_message: welcomeMessage,
          quick_options: quickOptions,
          theme_color: themeColor,
          text_color: textColor,
          bg_color: bgColor,
          position: position,
          padding: padding,
          icon_padding: iconPadding,
          custom_css: customCss,
          api_key: apiKey,
          rate_limit: rateLimit,
          session_timeout: sessionTimeout,
          bot_active: botActive,
          ai_enabled: aiEnabled,
          ai_provider: aiProvider,
          system_prompt: systemPrompt,
          lead_capture_enabled: leadCaptureEnabled,
          lead_capture_prompt: leadCapturePrompt,
          lead_capture_trigger_count: leadCaptureTriggerCount,
          notification_email: notificationEmail,
          pre_chat_form_enabled: preChatFormEnabled,
          logo_url: logoUrl,
          favicon_url: faviconUrl,
          site_url: siteUrl,
          sitemap_url: sitemapUrl,
          sheet_tab_name: sheetTabName,
          help_faqs: helpFaqs,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) {
      console.error('Supabase save error:', error);
      return NextResponse.json({ error: 'Failed to save configuration' }, { status: 500, headers: corsHeaders() });
    }

    return NextResponse.json({ success: true, bot: data }, { status: 200, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders() });
  }
}