import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import os from 'os';

// Use /tmp directory on serverless environments like Vercel
const DATA_DIR = path.join(os.tmpdir(), 'chatbot-data');

function ensureDataDirExists() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.error('Error creating data directory:', err);
  }
}

function getBotFilePath(botId: string) {
  return path.join(DATA_DIR, `${botId}.json`);
}

function readBotData(botId: string) {
  try {
    const filePath = getBotFilePath(botId);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (e) {
    console.error('Error reading bot file:', e);
  }
  return null;
}

function saveBotData(botId: string, data: any) {
  try {
    ensureDataDirExists();
    const filePath = getBotFilePath(botId);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving bot file:', e);
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const botId = searchParams.get('botId');

  if (!botId) {
    return NextResponse.json({ error: 'Bot ID required' }, { status: 400 });
  }

  const existingData = readBotData(botId);

  // Return stored config or fallback defaults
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
      { label: 'Where are you located?', answer: 'Our main office is located downtown.' },
    ],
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

    const currentConfig = readBotData(botId) || {};
    const updatedConfig = { ...currentConfig, ...body };

    saveBotData(botId, updatedConfig);

    return NextResponse.json({ success: true, bot: updatedConfig });
  } catch (err) {
    console.error('POST /api/bot error:', err);
    return NextResponse.json({ error: 'Failed to save configuration' }, { status: 500 });
  }
}