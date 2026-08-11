import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Path to store bot configurations persistently on disk
const DATA_FILE = path.join(process.cwd(), 'bots-data.json');

// Helper to read bots from JSON file
function readBotsFromFile(): Record<string, any> {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading bot file:', error);
  }
  return {};
}

// Helper to write bots to JSON file
function saveBotsToFile(bots: Record<string, any>) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(bots, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing bot file:', error);
  }
}

function isAuthorized(req: NextRequest) {
  const authHeader = req.headers.get('Authorization');
  return authHeader && authHeader.startsWith('Bearer ');
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId');

  const botDatabase = readBotsFromFile();

  // Widget embeds fetch without auth headers
  if (botId && !req.headers.get('Authorization')) {
    const config = botDatabase[botId];

    // Fallback if bot isn't saved yet
    if (!config) {
      return NextResponse.json({
        botId,
        botName: 'Chat Assistant',
        welcomeMessage: 'Hello! How can I help you today?',
        themeColor: '#4F46E5',
        textColor: '#1E293B',
        bgColor: '#FFFFFF',
        position: 'bottom-right',
        botActive: true,
        aiEnabled: true,
        aiProvider: 'gemini',
        quickOptions: [],
      });
    }

    return NextResponse.json(config);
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

  const botDatabase = readBotsFromFile();

  botDatabase[botId] = {
    ...botDatabase[botId],
    ...body,
    botId,
  };

  // Save changes to disk
  saveBotsToFile(botDatabase);

  return NextResponse.json({ success: true, bot: botDatabase[botId] });
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId');

  const botDatabase = readBotsFromFile();

  if (botId && botDatabase[botId]) {
    delete botDatabase[botId];
    saveBotsToFile(botDatabase);
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Bot not found' }, { status: 404 });
}