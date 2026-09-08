import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { GoogleGenAI } from '@google/genai';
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
const MAX_HISTORY_TURNS = 8;

interface HistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Instructions for the AI.
 *
 * IMPORTANT:
 * The AI should NEVER generate HTML links.
 * It should only generate Markdown links.
 *
 * Example:
 * [Bread Recipe](https://www.ilfornino.com/actual-recipe-url)
 *
 * Our server converts those Markdown links to HTML later.
 */
const INTERACTION_INSTRUCTIONS = `

RESPONSE FORMAT RULES:

- Use **bold** for product names or important terms.
- Keep paragraphs short.
- Use numbered or bulleted lists when presenting multiple choices or steps.

LINK RULES:

- NEVER generate HTML <a> tags.
- NEVER generate href attributes.
- NEVER generate target attributes.
- NEVER generate rel attributes.
- NEVER generate class attributes for links.
- Links MUST be written using Markdown only:
  [Exact Name](https://full-url)

SPECIFIC RESOURCE RULES:

- When the visitor asks for a URL, link, recipe URL, recipe page, product page, blog post, article, video, manual, or other specific resource, provide the URL for the EXACT requested resource.
- Do NOT provide https://www.ilfornino.com/ when the visitor is asking for a specific recipe, product, article, video, or other page.
- Do NOT use the homepage as a substitute for a specific requested page.
- Do NOT invent or guess URLs.
- Only provide a specific URL when you are genuinely confident it is the correct URL.
- If the exact URL is not known, clearly say that you cannot confirm the exact URL instead of linking to the homepage.
- If an exact resource URL is available in the supplied website/resource context, ALWAYS use that exact URL.
- When mentioning a specific recipe, product, blog post, or video with a known URL, link the first mention using Markdown.

EXAMPLE:

Visitor:
recipe for bread url

Correct:
You can find the [Bread Recipe](https://www.ilfornino.com/ACTUAL-BREAD-RECIPE-URL) here.

Incorrect:
You can browse our recipes at [ilFornino Website](https://www.ilfornino.com/).

Incorrect:
You can find the recipe here: <a href="...">Bread Recipe</a>

If the visitor asks about multiple specific products, recipes, articles, or videos, provide a separate Markdown link for each distinct item.

OPTIONS:

- When it would help the visitor reply quickly, end your ENTIRE response with one line in exactly this format, with nothing after it:
  [[OPTIONS: Option one | Option two | Option three]]
- Include 2-4 short options, each under 6 words.
- Only add this line when distinct clickable choices genuinely help move the conversation forward.
- Skip it for simple factual answers, greetings, or when a free-text reply is more natural.
- Never mention or explain the OPTIONS format to the visitor.
`;

/**
 * Extract the optional clickable choices from the end of the AI response.
 */
function extractOptions(rawText: string): {
  reply: string;
  options: string[];
} {
  const match = rawText.match(/\[\[OPTIONS:\s*([\s\S]+?)\]\]\s*$/);

  if (!match) {
    return {
      reply: rawText.trim(),
      options: [],
    };
  }

  const options = match[1]
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const reply = rawText.slice(0, match.index).trim();

  return {
    reply,
    options,
  };
}

/**
 * Normalize a URL.
 *
 * Examples:
 *
 * ilfornino.com/recipes/bread
 * ->
 * https://ilfornino.com/recipes/bread
 *
 * https://www.ilfornino.com/recipes/bread
 * ->
 * unchanged
 */
function normalizeUrl(url: string): string {
  let cleanUrl = url.trim();

  // Remove accidental surrounding quotes.
  cleanUrl = cleanUrl.replace(/^["']+|["']+$/g, '');

  if (!/^https?:\/\//i.test(cleanUrl)) {
    cleanUrl = `https://${cleanUrl}`;
  }

  return cleanUrl;
}

/**
 * Defensive conversion:
 *
 * If the AI accidentally generates:
 *
 * <a href="https://www.ilfornino.com/recipe">
 *   Bread Recipe
 * </a>
 *
 * convert it back to:
 *
 * [Bread Recipe](https://www.ilfornino.com/recipe)
 *
 * This prevents HTML from being processed twice.
 */
function normalizeHtmlLinks(rawText: string): string {
  return rawText.replace(
    /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
    (_match, url: string, title: string) => {
      const cleanUrl = normalizeUrl(url);

      // Remove any nested HTML from the title.
      const cleanTitle = title
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      return `[${cleanTitle}](${cleanUrl})`;
    }
  );
}

/**
 * Extract Markdown links and convert them to HTML.
 *
 * Input:
 *
 * You can find the [Bread Recipe](https://www.ilfornino.com/recipes/bread).
 *
 * Output:
 *
 * You can find the
 * <a href="https://www.ilfornino.com/recipes/bread" ...>
 * Bread Recipe
 * </a>.
 */
function extractLinks(rawText: string): {
  text: string;
  links: { title: string; url: string }[];
} {
  const links: { title: string; url: string }[] = [];

  /**
   * Supports:
   *
   * [Title](https://example.com/page)
   *
   * and avoids spaces inside the URL.
   */
  const LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;

  const text = rawText.replace(
    LINK_RE,
    (_match, title: string, url: string) => {
      const cleanTitle = title
        .replace(/<[^>]*>/g, '')
        .trim();

      const cleanUrl = normalizeUrl(url);

      links.push({
        title: cleanTitle,
        url: cleanUrl,
      });

      return `<a href="${escapeHtmlAttribute(cleanUrl)}" target="_blank" rel="noopener noreferrer" class="ilf-inline-link">${escapeHtml(cleanTitle)}</a>`;
    }
  );

  return {
    text,
    links,
  };
}

/**
 * Escape normal HTML text.
 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Escape values used inside HTML attributes.
 */
function escapeHtmlAttribute(value: string): string {
  return escapeHtml(value);
}

/**
 * Optional helper for recipe/product context.
 *
 * If your bot has actual URLs available from your database,
 * you should add them here instead of relying entirely on
 * the model's knowledge.
 *
 * For example:
 *
 * const siteResourceContext = `
 * AVAILABLE ILFORNINO RECIPES:
 *
 * - Bread Recipe: https://www.ilfornino.com/recipes/bread
 * - Pizza Recipe: https://www.ilfornino.com/recipes/pizza
 * `;
 *
 * IMPORTANT:
 * Replace these examples with your REAL URLs.
 */
function getSiteResourceContext(): string {
  return `
IMPORTANT WEBSITE RESOURCE RULE:

When the visitor requests a specific recipe, product, article, video, or other page,
use the exact page URL if it is available in your knowledge or supplied context.

Never replace a specific resource URL with the ilFornino homepage.

Do not invent URLs.
`;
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
      pageUrl,
    } = await req.json();

    if (!botId || !message) {
      return NextResponse.json(
        {
          error: 'Bot ID and message are required',
        },
        {
          status: 400,
          headers: corsHeaders(),
        }
      );
    }

    if (
      typeof message !== 'string' ||
      message.length > MAX_MESSAGE_LENGTH
    ) {
      return NextResponse.json(
        {
          error: `Message must be a string under ${MAX_MESSAGE_LENGTH} characters`,
        },
        {
          status: 400,
          headers: corsHeaders(),
        }
      );
    }

    /**
     * Clean and limit conversation history.
     */
    const clientHistory: HistoryTurn[] = Array.isArray(history)
      ? history
          .filter(
            (h): h is HistoryTurn =>
              h &&
              (h.role === 'user' || h.role === 'assistant') &&
              typeof h.content === 'string'
          )
          .slice(-MAX_HISTORY_TURNS)
          .map((h) => ({
            role: h.role,
            content: h.content.slice(0, MAX_MESSAGE_LENGTH),
          }))
      : [];

    /**
     * Load bot.
     */
    const { data: bot, error } = await supabase
      .from('bots')
      .select('*')
      .eq('id', botId)
      .single();

    if (error || !bot) {
      return NextResponse.json(
        {
          error: 'Bot not found',
        },
        {
          status: 404,
          headers: corsHeaders(),
        }
      );
    }

    /**
     * Check bot status.
     */
    if (!bot.bot_active) {
      return NextResponse.json(
        {
          error: 'This bot is currently inactive',
        },
        {
          status: 403,
          headers: corsHeaders(),
        }
      );
    }

    /**
     * Rate limiting.
     */
    const requestClientKey = getClientKey(req);

    const clientKey =
      requestClientKey !== 'unknown'
        ? requestClientKey
        : sessionId || 'unknown';

    const limitPerMin = Number(bot.rate_limit) || 20;

    const { allowed } = await checkRateLimit(
      botId,
      clientKey,
      limitPerMin
    );

    if (!allowed) {
      return NextResponse.json(
        {
          error:
            'Too many messages, please slow down and try again in a minute.',
        },
        {
          status: 429,
          headers: corsHeaders(),
        }
      );
    }

    /**
     * Check AI configuration.
     */
    if (!bot.ai_enabled || !bot.api_key) {
      return NextResponse.json(
        {
          reply:
            '[AI Disabled/No API Key]: Please configure your API key in the dashboard.',
          options: [],
          cards: [],
        },
        {
          headers: corsHeaders(),
        }
      );
    }

    const apiKey = bot.api_key;
    const provider = (
      bot.ai_provider || 'gemini'
    ).toLowerCase();

    /**
     * Default system prompt.
     */
    const defaultPrompt = `
You are the official AI Customer Support Assistant for ilFornino.

Official website:
https://www.ilfornino.com/

STRICT GUARDRAILS:

1. ONLY answer questions related to ilFornino products, wood-fired pizza ovens, pizza accessories, outdoor kitchens, shipping, cooking, and ilFornino recipes.

2. If asked about unrelated topics or other websites/brands, politely state:
"I am the ilFornino support assistant and can only help with ilFornino products and services."

3. Do not recommend competitors.

4. Do not discuss unrelated general topics.

5. When providing links, follow the LINK RULES exactly.
`;

    /**
     * Combine:
     *
     * Bot's custom system prompt
     * +
     * Resource context
     * +
     * interaction/link rules
     */
    const systemPrompt =
      (bot.system_prompt || defaultPrompt) +
      getSiteResourceContext() +
      INTERACTION_INSTRUCTIONS;

    let aiReply = '';
    let providerFailed = false;

    /**
     * GEMINI
     */
    if (provider === 'gemini') {
      try {
        const ai = new GoogleGenAI({
          apiKey,
        });

        const contents = [
          ...clientHistory.map((h) => ({
            role:
              h.role === 'assistant'
                ? 'model'
                : 'user',
            parts: [
              {
                text: h.content,
              },
            ],
          })),
          {
            role: 'user',
            parts: [
              {
                text: message,
              },
            ],
          },
        ];

        const response =
          await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents,
            config: {
              systemInstruction: systemPrompt,
            },
          });

        aiReply =
          response.text ||
          'Sorry, I could not process that. Please try again.';
      } catch (geminiError: any) {
        console.error(
          'Gemini SDK Error:',
          geminiError
        );

        providerFailed = true;
      }
    }

    /**
     * CLAUDE
     */
    else if (provider === 'claude') {
      try {
        const response = await fetch(
          'https://api.anthropic.com/v1/messages',
          {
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
                ...clientHistory.map((h) => ({
                  role: h.role,
                  content: h.content,
                })),
                {
                  role: 'user',
                  content: message,
                },
              ],
            }),
          }
        );

        const data = await response.json();

        if (!response.ok || data.error) {
          console.error(
            'Claude API Error:',
            data.error
          );

          providerFailed = true;
        } else {
          aiReply =
            data?.content?.[0]?.text ||
            'Sorry, I could not process that. Please try again.';
        }
      } catch (claudeErr: any) {
        console.error(
          'Claude Fetch Exception:',
          claudeErr
        );

        providerFailed = true;
      }
    }

    /**
     * OPENAI
     */
    else {
      try {
        const response = await fetch(
          'https://api.openai.com/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [
                {
                  role: 'system',
                  content: systemPrompt,
                },
                ...clientHistory.map((h) => ({
                  role: h.role,
                  content: h.content,
                })),
                {
                  role: 'user',
                  content: message,
                },
              ],
              max_tokens: 1024,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok || data.error) {
          console.error(
            'OpenAI API Error:',
            data.error
          );

          providerFailed = true;
        } else {
          aiReply =
            data?.choices?.[0]?.message?.content ||
            'Sorry, I could not process that. Please try again.';
        }
      } catch (openAiErr: any) {
        console.error(
          'OpenAI Connection Error:',
          openAiErr
        );

        providerFailed = true;
      }
    }

    /**
     * Provider failed.
     */
    if (providerFailed) {
      return NextResponse.json(
        {
          reply:
            "Sorry, I'm having trouble responding right now. Please try again in a moment.",
          options: [],
          cards: [],
        },
        {
          headers: corsHeaders(),
        }
      );
    }

    /**
     * ---------------------------------------------------------
     * RESPONSE PROCESSING
     * ---------------------------------------------------------
     *
     * 1. Extract options.
     * 2. Convert accidental HTML links -> Markdown.
     * 3. Convert Markdown links -> HTML.
     * 4. Generate cards from the extracted URLs.
     */

    const {
      reply: replyWithOptions,
      options,
    } = extractOptions(aiReply);

    /**
     * Defensive step.
     *
     * If AI produced:
     *
     * <a href="...">Bread Recipe</a>
     *
     * convert it to:
     *
     * [Bread Recipe](...)
     *
     * before extractLinks().
     */
    const normalizedReply =
      normalizeHtmlLinks(replyWithOptions);

    /**
     * Convert Markdown links to HTML.
     */
    const {
      text: reply,
      links,
    } = extractLinks(normalizedReply);

    /**
     * Build link preview cards.
     */
    let cards: LinkCard[] = [];

    if (links.length) {
      try {
        cards = await buildLinkCards(links);
      } catch (cardErr) {
        console.error(
          'Link card build error:',
          cardErr
        );
      }
    }

    /**
     * Persist conversation.
     */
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
          pageUrl,
        });
      } catch (persistErr) {
        console.error(
          'Conversation persistence error:',
          persistErr
        );
      }
    }

    /**
     * Return final response.
     */
    return NextResponse.json(
      {
        reply,
        options,
        cards,
      },
      {
        headers: corsHeaders(),
      }
    );
  } catch (err) {
    console.error(
      'AI Processing Error:',
      err
    );

    return NextResponse.json(
      {
        error:
          'Server error processing AI message',
      },
      {
        status: 500,
        headers: corsHeaders(),
      }
    );
  }
}

/**
 * Persist conversation turn.
 */
async function persistTurn(params: {
  botId: string;
  sessionId: string;
  visitorName?: string;
  visitorEmail?: string;
  visitorPhone?: string;
  userText: string;
  assistantText: string;
  pageUrl?: string;
}) {
  const {
    botId,
    sessionId,
    visitorName,
    visitorEmail,
    visitorPhone,
    userText,
    assistantText,
    pageUrl,
  } = params;

  /**
   * Find existing conversation.
   */
  const { data: existing } =
    await supabase
      .from('conversations')
      .select(
        'id, visitor_name, visitor_email, visitor_phone'
      )
      .eq('bot_id', botId)
      .eq('session_id', sessionId)
      .maybeSingle();

  let conversationId: string;

  /**
   * Existing conversation.
   */
  if (existing) {
    conversationId = existing.id;

    const updates: Record<
      string,
      unknown
    > = {
      last_message_at:
        new Date().toISOString(),
    };

    if (pageUrl) {
      updates.last_page_url = pageUrl;
    }

    if (
      visitorName &&
      !existing.visitor_name
    ) {
      updates.visitor_name =
        visitorName;
    }

    if (
      visitorEmail &&
      !existing.visitor_email
    ) {
      updates.visitor_email =
        visitorEmail;
    }

    if (
      visitorPhone &&
      !existing.visitor_phone
    ) {
      updates.visitor_phone =
        visitorPhone;
    }

    await supabase
      .from('conversations')
      .update(updates)
      .eq('id', conversationId);
  }

  /**
   * New conversation.
   */
  else {
    const {
      data: created,
      error: createError,
    } = await supabase
      .from('conversations')
      .insert({
        bot_id: botId,
        session_id: sessionId,
        visitor_name:
          visitorName || null,
        visitor_email:
          visitorEmail || null,
        visitor_phone:
          visitorPhone || null,
        last_page_url:
          pageUrl || null,
      })
      .select('id')
      .single();

    if (
      createError ||
      !created
    ) {
      throw createError;
    }

    conversationId =
      created.id;
  }

  /**
   * Store user + assistant messages.
   */
  await supabase
    .from('messages')
    .insert([
      {
        conversation_id:
          conversationId,
        role: 'user',
        content: userText,
        message_type: 'text',
        page_url:
          pageUrl || null,
      },
      {
        conversation_id:
          conversationId,
        role: 'assistant',
        content: assistantText,
        message_type: 'text',
        page_url:
          pageUrl || null,
      },
    ]);
}
