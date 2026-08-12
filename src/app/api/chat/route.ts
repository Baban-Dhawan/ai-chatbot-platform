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
    const { botId, message } = await req.json();

    if (!botId || !message) {
      return NextResponse.json({ error: 'Bot ID and message are required' }, { status: 400, headers: corsHeaders() });
    }

    // 1. Fetch Bot Configuration from Supabase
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

    // 2. GOOGLE GEMINI AI
    if (provider === 'gemini') {
      // Standard stable REST endpoint for Gemini 1.5 Flash
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nUser Question: ${message}` }]
            }
          ]
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        console.error('Gemini API Error Detail:', JSON.stringify(data, null, 2));
        
        // If the key is invalid or permissions are missing, show actionable feedback
        if (data?.error?.status === 'INVALID_ARGUMENT' || data?.error?.code === 400) {
          aiReply = `Gemini API Error: ${data.error.message}`;
        } else {
          aiReply = `Gemini API Error (${response.status}): ${data?.error?.message || 'Failed to communicate with Gemini.'}`;
        }
      } else {
        aiReply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, Gemini could not process your request.';
      }
    }

    // 3. OPENAI GPT-4o MINI
    else if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message }
          ],
        }),
      });

      const data = await response.json();
      aiReply = data?.choices?.[0]?.message?.content || 'Sorry, OpenAI could not process your request.';
    }

    // 4. ANTHROPIC CLAUDE
    else if (provider === 'claude') {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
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