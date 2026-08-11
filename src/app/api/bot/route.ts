import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Local storage directory for persistence
const DATA_DIR = path.join(process.cwd(), '.data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getBotFilePath(botId: string) {
  return path.join(DATA_DIR, `${botId}.json`);
}

function readBotData(botId: string) {
  const filePath = getBotFilePath(botId);
  if (fs.existsSync(filePath)) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    } catch (e) {
      console.error('Error reading bot file:', e);
    }
  }
  return null;
}

function saveBotData(botId: string, data: any) {
  const filePath = getBotFilePath(botId);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId');

  if (!botId) {
    return NextResponse.json({ error: 'Bot ID required' }, { status: 400 });
  }

  const existingData = readBotData(botId);

  // Fallback defaults if file doesn't exist yet
  const config = existingData || {
    botId,
    botName: 'Chatbot Project',
    welcomeMessage: 'Hello! How can I help you today?',
    themeColor: '#4F46E5',
    textColor: '#1E293B',
    bgColor: '#FFFFFF',
    position: 'bottom-right',
    botActive: true,
    aiEnabled: true,
    aiProvider: 'gemini',
    quickOptions: [
      { label: 'What are your working hours?', answer: 'We are open Mon-Fri, 9 AM - 5 PM.' },
      { label: 'Where are you located?', answer: 'Our main office is located downtown.' }
    ]
  };

  return NextResponse.json(config);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    let { botId } = body;

    if (!botId) {
      botId = `bot_${Date.now()}`;
      body.botId = botId;
    }

    // Merge with existing data and save to JSON file
    const currentConfig = readBotData(botId) || {};
    const updatedConfig = { ...currentConfig, ...body };

    saveBotData(botId, updatedConfig);

    return NextResponse.json({ success: true, bot: updatedConfig });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to save configuration' }, { status: 500 });
  }
}