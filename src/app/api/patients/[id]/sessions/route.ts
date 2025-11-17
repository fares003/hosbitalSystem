import { NextRequest, NextResponse } from 'next/server';
import { GoogleSheetsService } from '@/lib/google-sheets';

const sheetsService = GoogleSheetsService.getInstance();

interface PatientSessionsRouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(request: NextRequest, { params }: PatientSessionsRouteParams) {
  try {
    const { id: patientId } = await params;
    
    console.log('📅 Fetching sessions for patient:', patientId);

    const sessions = await sheetsService.getSessionsByPatient(patientId);
    
    console.log('✅ Found', sessions.length, 'sessions for patient:', patientId);
    return NextResponse.json(sessions);
  } catch (error) {
    console.error('❌ Error fetching patient sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch patient sessions' },
      { status: 500 }
    );
  }
}