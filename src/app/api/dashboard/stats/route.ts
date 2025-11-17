import { NextResponse } from 'next/server';
import { db } from '@/lib/google-sheets';

export async function GET() {
  try {
    // Get all users and sessions from Google Sheets
    const [users, sessions] = await Promise.all([
      db.getAllUsers(),
      db.getAllSessions()
    ]);

    // Calculate stats
    const totalPatients = users.filter(user => user.role === 'patient').length;
    const totalDoctors = users.filter(user => user.role === 'doctor').length;
    const totalNurses = users.filter(user => user.role === 'nurse').length;
    
    // Calculate today's sessions
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);
    
    const todaySessions = sessions.filter(session => {
      const sessionDate = new Date(session.date);
      return sessionDate >= todayStart && sessionDate < todayEnd;
    });

    // Calculate session status distribution
    const scheduledSessions = sessions.filter(session => session.status === 'scheduled').length;
    const inProgressSessions = sessions.filter(session => session.status === 'in-progress').length;
    const completedSessions = sessions.filter(session => session.status === 'completed').length;

    const stats = {
      totalPatients,
      totalDoctors,
      totalNurses,
      totalSessions: sessions.length,
      todaySessions: todaySessions.length,
      scheduledSessions,
      inProgressSessions,
      completedSessions
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { message: 'Error fetching dashboard stats' },
      { status: 500 }
    );
  }
}