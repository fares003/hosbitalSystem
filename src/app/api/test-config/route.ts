import { NextResponse } from 'next/server';
import { db } from '@/lib/google-sheets';

export async function GET() {
  try {
    // Test Google Sheets configuration 
    const config = {
      GOOGLE_SPREADSHEET_ID: process.env.GOOGLE_SPREADSHEET_ID || 'Not set',
      GOOGLE_SERVICE_ACCOUNT_EMAIL: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || 'Not set',
      GOOGLE_PRIVATE_KEY: process.env.GOOGLE_PRIVATE_KEY ? 'Set (length: ' + process.env.GOOGLE_PRIVATE_KEY.length + ')' : 'Not set',
    };

    const isConfigured = !!(process.env.GOOGLE_SPREADSHEET_ID && process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY);

    return NextResponse.json({
      message: 'Environment variables check',
      config,
      isConfigured,
      status: 'success'
    });
  } catch (error) {
    return NextResponse.json({
      message: 'Error checking configuration',
      error: error instanceof Error ? error.message : 'Unknown error',
      status: 'error'
    });
  }
}