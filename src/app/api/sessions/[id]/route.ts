import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/google-sheets';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;
    const body = await request.json();
    
    const updatedSession = await db.updateSession(sessionId, body);
    
    if (!updatedSession) {
      return NextResponse.json(
        { message: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedSession);
  } catch (error) {
    console.error('Error updating session:', error);
    return NextResponse.json(
      { message: 'Error updating session' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;
    
    // For now, we'll get all sessions and filter by ID
    // This could be optimized with a getSessionById method
    const sessions = await db.getAllSessions();
    const session = sessions.find(s => s.id === sessionId);
    
    if (!session) {
      return NextResponse.json(
        { message: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(session);
  } catch (error) {
    console.error('Error fetching session:', error);
    return NextResponse.json(
      { message: 'Error fetching session' },
      { status: 500 }
    );
  }
}