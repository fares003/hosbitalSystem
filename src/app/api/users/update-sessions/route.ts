import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/google-sheets';

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, totalSessions, remainingSessions } = body;

    if (!userId || totalSessions === undefined || remainingSessions === undefined) {
      return NextResponse.json(
        { message: 'Missing required fields: userId, totalSessions, remainingSessions' },
        { status: 400 }
      );
    }

    const updatedUser = await db.updateUserSessions(
      userId,
      parseInt(totalSessions),
      parseInt(remainingSessions)
    );

    if (!updatedUser) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }

    // Remove password from response
    const { password, ...safeUser } = updatedUser;
    return NextResponse.json(safeUser);
  } catch (error) {
    console.error('Error updating user sessions:', error);
    return NextResponse.json(
      { message: 'Error updating user sessions' },
      { status: 500 }
    );
  }
}