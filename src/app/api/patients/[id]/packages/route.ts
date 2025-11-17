import { NextRequest, NextResponse } from 'next/server';
import { GoogleSheetsService } from '@/lib/google-sheets';

const sheetsService = GoogleSheetsService.getInstance();

interface PatientPackagesRouteParams {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(request: NextRequest, { params }: PatientPackagesRouteParams) {
  try {
    const { id: patientId } = await params;
    
    console.log('📦 Fetching packages for patient:', patientId);

    const patientPackages = await sheetsService.getPatientPackages(patientId);
    
    console.log('✅ Found', patientPackages.length, 'packages for patient:', patientId);
    return NextResponse.json(patientPackages);
  } catch (error) {
    console.error('❌ Error fetching patient packages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch patient packages' },
      { status: 500 }
    );
  }
}