import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    { status: 'ok', store: 'ilfornino.com', framework: 'Next.js App Router' },
    { status: 200 }
  );
}