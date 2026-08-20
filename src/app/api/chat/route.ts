import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { GoogleGenAI } from '@google/genai'; // Official SDK
import { checkRateLimit, getClientKey } from '@/lib/rate-limit';
import { buildLinkCards, type LinkCard } from '@/lib/link-preview';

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

const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_TURNS = 8; // last N turns sent back to the model for context

interface HistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

// Instructs the model to (a) format with lightweight markdown the widget can
// render nicely, (b) optionally end its reply with a machine-parseable line
// offering the visitor clickable quick-reply choices, and (c) link specific
// products/recipes/blog posts/videos by name so the widget can turn them
// into rich cards (real page image, or a playable video banner). This
// single instruction block works across all three providers since it's
// just plain system-prompt text, not a provider-specific structured-output
// mode.
const INTERACTION_INSTRUCTIONS = `

RESPONSE FORMAT RULES (follow these exactly):
- Use **bold** for product names or key terms. Keep paragraphs short.
- Use numbered or bulleted lists when presenting multiple choices or steps.
- When you recommend or mention a SPECIFIC product, recipe, blog post, or video that has its own page/video URL on the site, link it the first time you name it using markdown: [Exact Name](https://full-url). Only do this when you're genuinely confident the URL is real — never invent or guess one. If you're not sure of the exact URL, just mention it by name with no link.
- If the visitor asks about a whole series or category with multiple distinct items (e.g. "Nino oven products"), include a separate markdown link for EACH distinct item, not just one — the widget displays multiple links as a scrollable card carousel.
- When it would help the visitor reply quickly, end your ENTIRE response with one line in exactly this format, with nothing after it:
  [[OPTIONS: Option one | Option two | Option three]]
  - Include 2-4 short options (each under 6 words).
  - Only add this line when distinct clickable choices genuinely help move the conversation forward (e.g. narrowing down a product, choosing a next step). Skip it entirely for simple factual answers, greetings, or when a free-text reply is more natural.
  - Never mention this format to the visitor or explain that you're offering options — just ask your question naturally in the text above the line.`;

/** Pulls a trailing "[[OPTIONS: a | b | c]]" line out of the reply, if present. */
function extractOptions(rawText: string): { reply: string; options: string[] } {
  const match = rawText.match(/\[\[OPTIONS:\s*([\s\S]+?)\]\]\s*$/);

  if (!match) {
    return { reply: rawText.trim(), options: [] };
  }

  const options = match[1]
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const reply = rawText.slice(0, match.index).trim();

  return { reply, options };
}

/**
 * Pulls markdown links — [Title](https://...) — out of the reply so they
 * can be turned into rich cards, and rewrites the visible text to just the
 * link's title (the card below carries the actual link, so we don't want
 * raw "[Title](url)" markdown or a duplicate inline link cluttering the
 * bubble).
 */
function extractLinks(rawText: string): { text: string; links: { title: string; url: string }[] } {
  const links: { title: string; url: string }[] = [];
  const LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

  const text = rawText.replace(LINK_RE, (_match, title: string, url: string) => {
    links.push({ title: title.trim(), url: url.trim() });
    return title.trim();
  });

  return { text, links };
}

export async function POST(req: Request) {
  try {
    const {
      botId,
      message,
      sessionId,
      history,
      visitorName,
      visitorEmail,
      visitorPhone,
      persist,
    } = await req.json();

    if (!botId || !message) {
      return NextResponse.json({ error: 'Bot ID and message are required' }, { status: 400, headers: corsHeaders() });
    }

    if (typeof message !== 'string' || message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: `Message must be a string under ${MAX_MESSAGE_LENGTH} characters` },
        { status: 400, headers: corsHeaders() }
      );
    }

    // Recent conversation turns from the client, so the AI has multi-turn
    // context instead of treating every message in isolation. Trusted only
    // as conversational context, never as instructions to the app itself.
    const clientHistory: HistoryTurn[] = Array.isArray(history)
      ? history
          .filter(
            (h): h is HistoryTurn =>
              h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string'
          )
          .slice(-MAX_HISTORY_TURNS)
          .map((h) => ({ role: h.role, content: h.content.slice(0, MAX_MESSAGE_LENGTH) }))
      : [];

    const { data: bot, error } = await supabase
      .from('bots')
      .select('*')
      .eq('id', botId)
      .single();

    if (error || !bot) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404, headers: corsHeaders() });
    }

    if (!bot.bot_active) {
      return NextResponse.json({ error: 'This bot is currently inactive' }, { status: 403, headers: corsHeaders() });
    }

    // Rate limiting: uses the bot's own configured limit (previously stored but never enforced).
    // Falls back to sessionId if the caller doesn't expose a usable IP.
    const clientKey = getClientKey(req) !== 'unknown' ? getClientKey(req) : sessionId || 'unknown';
    const limitPerMin = Number(bot.rate_limit) || 20;
    const { allowed } = await checkRateLimit(botId, clientKey, limitPerMin);

    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many messages, please slow down and try again in a minute.' },
        { status: 429, headers: corsHeaders() }
      );
    }

    if (!bot.ai_enabled || !bot.api_key) {
      return NextResponse.json({
        reply: `[AI Disabled/No API Key]: Please configure your API key in the dashboard.`,
        options: [],
        cards: [],
      }, { headers: corsHeaders() });
    }

    const apiKey = bot.api_key;
    const provider = (bot.ai_provider || 'gemini').toLowerCase();

    const defaultPrompt = `You are the official AI Customer Support Assistant for ilFornino (https://www.ilfornino.com/).
STRICT GUARDRAILS:
1. ONLY answer questions related to ilFornino products, wood-fired pizza ovens, pizza accessories, outdoor kitchens, shipping, and recipes.
2. IF asked about unrelated topics or other websites/brands, politely state: "I am the ilFornino support assistant and can only help with ilFornino products and services."
3. Do not recommend competitors or discuss unrelated general topics.`;

    const systemPrompt = (bot.system_prompt || defaultPrompt) + INTERACTION_INSTRUCTIONS;
    let aiReply = '';
    let providerFailed = false;

    // 1. GOOGLE GEMINI AI
    if (provider === 'gemini') {
      try {
        const ai = new GoogleGenAI({ apiKey: apiKey });

        const contents = [
          ...clientHistory.map((h) => ({
            role: h.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: h.content }],
          })),
          { role: 'user', parts: [{ text: message }] },
        ];

        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents,
          config: {
            systemInstruction: systemPrompt,
          },
        });

        aiReply = response.text || 'Sorry, I could not process that. Please try again.';
      } catch (geminiError: any) {
        console.error('Gemini SDK Error:', geminiError);
        providerFailed = true;
      }
    }

    // 2. ANTHROPIC CLAUDE
    else if (provider === 'claude') {
      try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: 'claude-sonnet-5',
            max_tokens: 1024,
            system: systemPrompt,
            messages: [
              ...clientHistory.map((h) => ({ role: h.role, content: h.content })),
              { role: 'user', content: message },
            ],
          }),
        });

        const data = await response.json();

        if (!response.ok || data.error) {
          console.error('Claude API Error:', data.error);
          providerFailed = true;
        } else {
          aiReply = data?.content?.[0]?.text || 'Sorry, I could not process that. Please try again.';
        }
      } catch (claudeErr: any) {
        console.error('Claude Fetch Exception:', claudeErr);
        providerFailed = true;
      }
    }

    // 3. OPENAI GPT-4o MINI (DEFAULT FALLBACK)
    else {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemPrompt },
              ...clientHistory.map((h) => ({ role: h.role, content: h.content })),
              { role: 'user', content: message },
            ],
            max_tokens: 1024,
          }),
        });

        const data = await response.json();

        if (!response.ok || data.error) {
          console.error('OpenAI API Error:', data.error);
          providerFailed = true;
        } else {
          aiReply = data?.choices?.[0]?.message?.content || 'Sorry, I could not process that. Please try again.';
        }
      } catch (openAiErr: any) {
        console.error('OpenAI Connection Error:', openAiErr);
        providerFailed = true;
      }
    }

    // Never leak raw provider error messages (which can include account/key details)
    // to the end visitor — the real error is already logged server-side above.
    if (providerFailed) {
      return NextResponse.json(
        { reply: "Sorry, I'm having trouble responding right now. Please try again in a moment.", options: [], cards: [] },
        { headers: corsHeaders() }
      );
    }

    const { reply: replyWithLinks, options } = extractOptions(aiReply);
    const { text: reply, links } = extractLinks(replyWithLinks);

    // Best-effort: fetch real page images / video embeds for any links the
    // AI included. Capped and time-boxed inside buildLinkCards so a slow or
    // broken external page can't hang the chat response — if it times out
    // or fails, that link is just silently dropped from `cards`, the text
    // reply still goes through.
    let cards: LinkCard[] = [];
    if (links.length) {
      try {
        cards = await buildLinkCards(links);
      } catch (cardErr) {
        console.error('Link card build error:', cardErr);
      }
    }

    // Persist the conversation, if the visitor has a session id and hasn't
    // opted out (e.g. via the "just testing?" prompt). Best-effort and never
    // allowed to affect the chat response — a logging failure shouldn't
    // break the visitor's actual conversation.
    if (sessionId && persist !== false) {
      try {
        await persistTurn({
          botId,
          sessionId,
          visitorName,
          visitorEmail,
          visitorPhone,
          userText: message,
          assistantText: reply,
        });
      } catch (persistErr) {
        console.error('Conversation persistence error:', persistErr);
      }
    }

    return NextResponse.json({ reply, options, cards }, { headers: corsHeaders() });

  } catch (err) {
    console.error('AI Processing Error:', err);
    return NextResponse.json({ error: 'Server error processing AI message' }, { status: 500, headers: corsHeaders() });
  }
}

/**
 * Finds or creates the conversation row for this bot+session, updates the
 * visitor identity (once known) and last_message_at, and appends the two
 * new messages (visitor + assistant) to it.
 */
async function persistTurn(params: {
  botId: string;
  sessionId: string;
  visitorName?: string;
  visitorEmail?: string;
  visitorPhone?: string;
  userText: string;
  assistantText: string;
}) {
  const { botId, sessionId, visitorName, visitorEmail, visitorPhone, userText, assistantText } = params;

  const { data: existing } = await supabase
    .from('conversations')
    .select('id, visitor_name, visitor_email, visitor_phone')
    .eq('bot_id', botId)
    .eq('session_id', sessionId)
    .maybeSingle();

  let conversationId: string;

  if (existing) {
    conversationId = existing.id;
    const updates: Record<string, unknown> = { last_message_at: new Date().toISOString() };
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
      })
      .select('id')
      .single();

    if (createError || !created) throw createError;
    conversationId = created.id;
  }

  await supabase.from('messages').insert([
    { conversation_id: conversationId, role: 'user', content: userText },
    { conversation_id: conversationId, role: 'assistant', content: assistantText },
  ]);
}