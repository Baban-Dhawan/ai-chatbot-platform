import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    // Standardized check (trim email to avoid unexpected trailing space issues)
    const cleanEmail = email?.trim();

    // Replace this check with your database lookup or fixed admin user check
    if (cleanEmail === 'baban@indiwork.com' && password === 'Indi@123') {
      return NextResponse.json({
        success: true,
        token: 'fake-jwt-token-12345',
        user: { email: cleanEmail, name: 'Baban' },
      });
    }

    return NextResponse.json(
      { success: false, message: 'Invalid email or password' },
      { status: 401 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Server error during login' },
      { status: 500 }
    );
  }
}