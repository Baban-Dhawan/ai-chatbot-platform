import { NextRequest, NextResponse } from 'next/server';

let botDatabase: Record<string, any> = {
  'bot_ilfornino_123': {
    botId: 'bot_ilfornino_123',
    botName: 'ilFornino Assistant',
    welcomeMessage: 'Hello! Welcome to ilFornino Wood Fired Ovens. How can I help you today?',
    systemPrompt: 'You are a helpful sales assistant for ilFornino pizza ovens.',
    customCss: `/* Custom Chatbot Widget CSS */
#ilf-chat-trigger {
  background-color: #D32F2F !important;
}
.ilf-chat-header {
  background-color: #D32F2F !important;
}
.ilf-message.user {
  background-color: #D32F2F !important;
}`,
  },
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId') || 'bot_ilfornino_123';

  const config = botDatabase[botId] || botDatabase['bot_ilfornino_123'];

  return NextResponse.json(config, { headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const botId = body.botId || 'bot_ilfornino_123';

    botDatabase[botId] = {
      ...botDatabase[botId],
      ...body,
      botId,
    };

    return NextResponse.json(
      { success: true, bot: botDatabase[botId] },
      { headers: corsHeaders }
    );
  } catch (err) {
    return NextResponse.json({ error: 'Failed to update bot config' }, { status: 500 });
  }
}