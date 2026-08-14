import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { GoogleGenAI } from '@google/genai'; // Official SDK
import { checkRateLimit, getClientKey } from '@/lib/rate-limit';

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

export async function POST(req: Request) {
  try {
    const { botId, message, sessionId } = await req.json();

    if (!botId || !message) {
      return NextResponse.json({ error: 'Bot ID and message are required' }, { status: 400, headers: corsHeaders() });
    }

    if (typeof message !== 'string' || message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: `Message must be a string under ${MAX_MESSAGE_LENGTH} characters` },
        { status: 400, headers: corsHeaders() }
      );
    }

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
        reply: `[AI Disabled/No API Key]: Please configure your API key in the dashboard.`
      }, { headers: corsHeaders() });
    }

    const apiKey = bot.api_key;
    const provider = (bot.ai_provider || 'gemini').toLowerCase();

    const defaultPrompt = `You are the official AI Customer Support Assistant for ilFornino (https://www.ilfornino.com/).
STRICT GUARDRAILS:
1. ONLY answer questions related to ilFornino products, wood-fired pizza ovens, pizza accessories, outdoor kitchens, shipping, and recipes.
2. IF asked about unrelated topics or other websites/brands, politely state: "I am the ilFornino support assistant and can only help with ilFornino products and services."
3. Do not recommend competitors or discuss unrelated general topics.`;

    const systemPrompt = bot.system_prompt || defaultPrompt;
    let aiReply = '';
    let providerFailed = false;

    // 1. GOOGLE GEMINI AI
    if (provider === 'gemini') {
      try {
        const ai = new GoogleGenAI({ apiKey: apiKey });

        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: message,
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
              { role: 'user', content: message }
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
              { role: 'user', content: message }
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
      aiReply = "Sorry, I'm having trouble responding right now. Please try again in a moment.";
    }

    return NextResponse.json({ reply: aiReply }, { headers: corsHeaders() });

  } catch (err) {
    console.error('AI Processing Error:', err);
    return NextResponse.json({ error: 'Server error processing AI message' }, { status: 500, headers: corsHeaders() });
  }
}