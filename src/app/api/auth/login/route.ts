import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    // Basic credentials check (Replace with NextAuth/Supabase/Prisma in production)
    if (email === 'admin@ilfornino.com' && password === 'password123') {
      return NextResponse.json({
        success: true,
        user: { id: 'usr_ilfornino', email, name: 'ilFornino Admin' },
        token: 'mock-jwt-token-ilfornino',
      });
    }

    return NextResponse.json(
      { success: false, message: 'Invalid email or password' },
      { status: 401 }
    );
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}