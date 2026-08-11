import { NextRequest, NextResponse } from 'next/server';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(req: NextRequest) {
  try {
    const { message, botId } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message required' }, { status: 400, headers: corsHeaders });
    }

    const cleanMessage = message.trim().toLowerCase();
    const greetings = ['hi', 'hello', 'hey', 'hi there', 'hola'];

    let reply = 'Hello! How can I assist you with ilFornino products?';

    if (!greetings.some((g) => cleanMessage.startsWith(g))) {
      reply = 'Thank you for reaching out! Claude AI will answer this query once Module 2 is active.';
    }

    return NextResponse.json({ reply }, { status: 200, headers: corsHeaders });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500, headers: corsHeaders });
  }
}