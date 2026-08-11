import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { botId, message, apiKey, aiProvider } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Fallback if no API key is provided
    if (!apiKey) {
      return NextResponse.json({
        reply: `[No API Key Configured]: You said "${message}". Please add an API Key in Advanced Settings.`
      });
    }

    let aiReply = '';

    // 1. GOOGLE GEMINI AI
    if (aiProvider === 'gemini') {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: message }] }],
          }),
        }
      );

      const data = await response.json();
      aiReply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'Sorry, I could not generate a response from Gemini.';
    }

    // 2. OPENAI (GPT-4o / GPT-3.5)
    else if (aiProvider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: message }],
        }),
      });

      const data = await response.json();
      aiReply =
        data?.choices?.[0]?.message?.content ||
        'Sorry, I could not generate a response from OpenAI.';
    }

    // 3. ANTHROPIC CLAUDE AI
    else if (aiProvider === 'claude') {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 300,
          messages: [{ role: 'user', content: message }],
        }),
      });

      const data = await response.json();
      aiReply =
        data?.content?.[0]?.text ||
        'Sorry, I could not generate a response from Claude.';
    }

    return NextResponse.json({ reply: aiReply });
  } catch (error) {
    console.error('AI Request Failed:', error);
    return NextResponse.json(
      { error: 'Failed to process AI request' },
      { status: 500 }
    );
  }
}