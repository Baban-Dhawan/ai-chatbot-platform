import { NextRequest, NextResponse } from 'next/server';

let botDatabase: Record<string, any> = {
  'bot_default': {
    botId: 'bot_default',
    botName: 'Default Assistant',
    welcomeMessage: 'Hello! How can I help you today?',
    themeColor: '#4F46E5',
    textColor: '#1E293B',
    bgColor: '#FFFFFF',
    position: 'bottom-right',
    padding: '16',
    iconPadding: '12',
    botActive: true,
  },
};

// Simple Bearer token authorization guard
function isAuthorized(req: NextRequest) {
  const authHeader = req.headers.get('Authorization');
  return authHeader && authHeader.startsWith('Bearer ');
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId');

  // Widget embeds fetch without auth headers
  if (botId && !req.headers.get('Authorization')) {
    const config = botDatabase[botId];
    return NextResponse.json(config || { error: 'Not found' }, { status: config ? 200 : 404 });
  }

  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized access' }, { status: 401 });
  }

  if (botId) {
    return NextResponse.json(botDatabase[botId] || {}, { status: 200 });
  }

  return NextResponse.json({ bots: Object.values(botDatabase) });
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  let { botId } = body;

  if (!botId) {
    botId = `bot_${Date.now()}`;
  }

  botDatabase[botId] = {
    ...botDatabase[botId],
    ...body,
    botId,
  };

  return NextResponse.json({ success: true, bot: botDatabase[botId] });
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId');

  if (botId && botDatabase[botId]) {
    delete botDatabase[botId];
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Bot not found' }, { status: 404 });
}