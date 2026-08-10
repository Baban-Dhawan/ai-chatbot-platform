import { NextRequest, NextResponse } from 'next/server';

// Temporary in-memory bot store (Supports multiple bots)
let botDatabase: Record<string, any> = {
  'bot_ilfornino_main': {
    botId: 'bot_ilfornino_main',
    botName: 'ilFornino Main Store',
    welcomeMessage: 'Welcome to ilFornino! How can we help you choose a pizza oven?',
    systemPrompt: 'You are a sales assistant for ilFornino.',
    customCss: `/* Custom CSS */\n#ilf-chat-trigger { background-color: #D32F2F !important; }`,
  },
  'bot_ilfornino_support': {
    botId: 'bot_ilfornino_support',
    botName: 'ilFornino Customer Support',
    welcomeMessage: 'Hi! Need help with your order or installation?',
    systemPrompt: 'You are a support agent for ilFornino.',
    customCss: `/* Custom CSS */\n#ilf-chat-trigger { background-color: #1976D2 !important; }`,
  },
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

// GET /api/bot (list all bots) OR /api/bot?botId=xyz (single bot)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId');

  if (botId) {
    const config = botDatabase[botId];
    if (!config) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404, headers: corsHeaders });
    }
    return NextResponse.json(config, { headers: corsHeaders });
  }

  // Return list of all bots
  const botList = Object.values(botDatabase);
  return NextResponse.json({ bots: botList }, { headers: corsHeaders });
}

// POST /api/bot (Create or Update a bot)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    let { botId, botName, welcomeMessage, systemPrompt, customCss } = body;

    // Create a new bot ID if none provided
    if (!botId) {
      botId = `bot_${Date.now()}`;
    }

    botDatabase[botId] = {
      botId,
      botName: botName || 'New Assistant',
      welcomeMessage: welcomeMessage || 'Hello! How can I help you?',
      systemPrompt: systemPrompt || '',
      customCss: customCss || '',
    };

    return NextResponse.json(
      { success: true, bot: botDatabase[botId] },
      { headers: corsHeaders }
    );
  } catch (err) {
    return NextResponse.json({ error: 'Failed to save bot' }, { status: 500 });
  }
} 