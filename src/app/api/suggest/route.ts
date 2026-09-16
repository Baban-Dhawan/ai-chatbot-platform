import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { findMatchingSitemapPages } from '@/lib/sitemap-sheets';

export const dynamic = 'force-dynamic';

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

/**
 * GET /api/suggest?botId=...&q=...
 *
 * Public, widget-facing. Returns short suggestion chips shown above the
 * chat input as the visitor types. Two sources, in priority order:
 *   1. Real page titles from the bot's Google Sheet tab that match the query
 *   2. The bot's configured quick options, as a fallback / for an empty query
 *
 * Never returns URLs or anything sensitive — just display strings the
 * widget drops into the input when clicked.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const botId = searchParams.get('botId');
    const q = (searchParams.get('q') || '').trim();

    if (!botId) {
      return NextResponse.json(
        { error: 'Bot ID is required' },
        { status: 400, headers: corsHeaders() }
      );
    }

    const { data: bot, error } = await supabase
      .from('bots')
      .select('sheet_tab_name, quick_options')
      .eq('id', botId)
      .single();

    if (error || !bot) {
      return NextResponse.json({ suggestions: [] }, { headers: corsHeaders() });
    }

    const suggestions: string[] = [];
    const seen = new Set<string>();

    const push = (value: string) => {
      const clean = value.trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      suggestions.push(clean);
    };

    // 1. Page-title matches (only once the visitor has typed enough to be meaningful)
    if (q.length >= 2) {
      try {
        const pages = await findMatchingSitemapPages(bot.sheet_tab_name, q, 6);
        for (const page of pages) {
          // Page titles often carry a trailing brand suffix ("... | ilFornino").
          // Strip it so chips stay short and scannable.
          push(page.title.split('|')[0].trim());
        }
      } catch (pageErr) {
        console.error('Suggest page lookup error:', pageErr);
      }
    }

    // 2. Quick options as fallback (and for the empty/initial state)
    const quickOptions = Array.isArray(bot.quick_options) ? bot.quick_options : [];
    for (const option of quickOptions) {
      const label = typeof option === 'string' ? option : option?.label;
      if (!label) continue;
      if (q.length >= 2 && !String(label).toLowerCase().includes(q.toLowerCase())) continue;
      push(String(label));
    }

    return NextResponse.json(
      { suggestions: suggestions.slice(0, 5) },
      { headers: corsHeaders() }
    );
  } catch (err) {
    console.error('Suggest error:', err);
    // Suggestions are a nicety — never surface an error to the widget.
    return NextResponse.json({ suggestions: [] }, { headers: corsHeaders() });
  }
}
