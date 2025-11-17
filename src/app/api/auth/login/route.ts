import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/google-sheets';
import { verifyPassword, generateToken } from '@/lib/auth';
import { z } from 'zod';

const loginSchema = z.object({
  phone: z.string().min(1, 'Phone number is required'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(req: NextRequest) {
  console.log('=== LOGIN API CALLED ===');
  try {
    const body = await req.json();
    console.log('Login attempt for phone:', body.phone);
    const validatedData = loginSchema.parse(body);

    // Get user by phone
    const user = await db.getUserByPhone(validatedData.phone);
    console.log('User found:', user ? 'Yes' : 'No');
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid phone number or password' },
        { status: 401 }
      );
    }

    // Verify password
    const isValidPassword = await verifyPassword(validatedData.password, user.password);
    
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid phone number or password' },
        { status: 401 }
      );
    }

    // Generate token
    const token = generateToken(user);

    // Remove sensitive data from response
    const userResponse = {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      dateOfBirth: user.dateOfBirth,
    };

    // Create response with token cookie
    const response = NextResponse.json({
      user: userResponse,
      token,
    });

    // Set token as HTTP-only cookie for middleware
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/'
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}