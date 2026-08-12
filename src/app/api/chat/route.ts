import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { GoogleGenAI } from '@google/genai'; // Official SDK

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
    const { botId, message } = await req.json();

    if (!botId || !message) {
      return NextResponse.json({ error: 'Bot ID and message are required' }, { status: 400, headers: corsHeaders() });
    }

    const { data: bot, error } = await supabase
      .from('bots')
      .select('*')
      .eq('id', botId)
      .single();

    if (error || !bot) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404, headers: corsHeaders() });
    }

    if (!bot.ai_enabled || !bot.api_key) {
      return NextResponse.json({
        reply: `[AI Disabled/No API Key]: Please configure your API key in the dashboard.`
      }, { headers: corsHeaders() });
    }

    const apiKey = bot.api_key;
    const provider = bot.ai_provider || 'gemini';

    const defaultPrompt = `You are the official AI Customer Support Assistant for ilFornino (https://www.ilfornino.com/).
STRICT GUARDRAILS:
1. ONLY answer questions related to ilFornino products, wood-fired pizza ovens, pizza accessories, outdoor kitchens, shipping, and recipes.
2. IF asked about unrelated topics or other websites/brands, politely state: "I am the ilFornino support assistant and can only help with ilFornino products and services."
3. Do not recommend competitors or discuss unrelated general topics.`;

    const systemPrompt = bot.system_prompt || defaultPrompt;
    let aiReply = '';

    // 2. GOOGLE GEMINI (USING OFFICIAL SDK)
// GOOGLE GEMINI AI
    if (provider === 'gemini') {
      try {
        const ai = new GoogleGenAI({ apiKey: apiKey });
        
        // Active model supported on standard generateContent
        const response = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: message,
          config: {
            systemInstruction: systemPrompt,
          },
        });

        aiReply = response.text || 'Sorry, Gemini could not process your request.';
      } catch (geminiError: any) {
        console.error('Gemini SDK Error:', geminiError);
        aiReply = `Gemini API Error: ${geminiError.message || 'Error communicating with Gemini'}`;
      }
    }

    // 3. ANTHROPIC CLAUDE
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
            model: 'claude-3-5-sonnet-20241022', // or 'claude-3-haiku-20240307'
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
          aiReply = `Claude API Error: ${data?.error?.message || 'Failed to connect to Anthropic'}`;
        } else {
          aiReply = data?.content?.[0]?.text || 'Sorry, Claude could not process your request.';
        }
      } catch (claudeErr: any) {
        console.error('Claude Fetch Exception:', claudeErr);
        aiReply = `Claude Connection Error: ${claudeErr.message}`;
      }
    }

    // 4. ANTHROPIC CLAUDE
    else if (provider === 'openai') {
      const response = await fetch('https://openai/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 400,
          system: systemPrompt,
          messages: [{ role: 'user', content: message }],
        }),
      });

      const data = await response.json();
      aiReply = data?.content?.[0]?.text || 'Sorry, Claude could not process your request.';
    }

    return NextResponse.json({ reply: aiReply }, { headers: corsHeaders() });

  } catch (err) {
    console.error('AI Processing Error:', err);
    return NextResponse.json({ error: 'Server error processing AI message' }, { status: 500, headers: corsHeaders() });
  }
}