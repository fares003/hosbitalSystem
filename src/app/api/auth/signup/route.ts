import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/google-sheets';
import { hashPassword, generateToken } from '@/lib/auth';
import { z } from 'zod';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(1, 'Phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  role: z.enum(['patient', 'doctor', 'nurse']),
  email: z.string().optional(),
  dateOfBirth: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = signupSchema.parse(body);

    // Check if user already exists with this phone number
    const existingUser = await db.getUserByPhone(validatedData.phone);
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this phone number already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);

    // Create user
    const userData = {
      name: validatedData.name,
      phone: validatedData.phone,
      password: hashedPassword,
      role: validatedData.role,
      email: validatedData.email,
      dateOfBirth: validatedData.dateOfBirth,
    };

    const user = await db.createUser(userData);

    // Generate token
    const token = generateToken(user);

    // Remove password from response
    const { password, ...userWithoutPassword } = userData;

    // Create response with token cookie
    const response = NextResponse.json({
      user: { ...userWithoutPassword, id: user.id },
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
    console.error('Signup error:', error);
    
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