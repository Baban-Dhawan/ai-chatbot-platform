import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase'; // Adjust import to your Supabase client setup

export async function POST(req: Request) {
  try {
    const { botId, name, email } = await req.json();

    if (!botId || !email) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('leads')
      .insert([{ bot_id: botId, name, email }]);

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}