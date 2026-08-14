import { NextRequest, NextResponse } from 'next/server';
import { createSessionValue, verifyPassword, SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const cleanEmail = email?.trim()?.toLowerCase();

    const authEmail = process.env.AUTH_EMAIL?.toLowerCase();
    const authPasswordHash = process.env.AUTH_PASSWORD_HASH;

    if (!authEmail || !authPasswordHash) {
      console.error('AUTH_EMAIL / AUTH_PASSWORD_HASH are not configured.');
      return NextResponse.json(
        { success: false, message: 'Server auth is not configured' },
        { status: 500 }
      );
    }

    if (
      !cleanEmail ||
      !password ||
      cleanEmail !== authEmail ||
      !verifyPassword(password, authPasswordHash)
    ) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ success: true, user: { email: cleanEmail } });

    response.cookies.set(SESSION_COOKIE_NAME, createSessionValue(cleanEmail), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { success: false, message: 'Server error during login' },
      { status: 500 }
    );
  }
}