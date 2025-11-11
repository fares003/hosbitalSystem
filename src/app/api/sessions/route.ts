import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/google-sheets';

export async function GET() {
  try {
    const sessions = await db.getAllSessions();
    return NextResponse.json(sessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json(
      { message: 'Error fetching sessions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const { patientId, patientName, doctorId, doctorName, nurseId, nurseName, date, duration, sessionType } = body;
    
    if (!patientId || !patientName || !doctorId || !doctorName || !nurseId || !nurseName || !date || !duration || !sessionType) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const sessionData = {
      patientId,
      patientName,
      doctorId,
      doctorName,
      nurseId,
      nurseName,
      date: new Date(date),
      duration: parseInt(duration),
      status: 'scheduled' as const,
      sessionType,
      notes: body.notes || ''
    };

    const session = await db.createSession(sessionData);
    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json(
      { message: 'Error creating session' },
      { status: 500 }
    );
  }
}