import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/google-sheets';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    
    const users = await db.getAllUsers();
    
    // Filter by role if specified
    const filteredUsers = role 
      ? users.filter(user => user.role === role)
      : users;

    // Remove password field from response for security
    const safeUsers = filteredUsers.map(user => {
      const { password, ...safeUser } = user;
      return safeUser;
    });

    return NextResponse.json(safeUsers);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { message: 'Error fetching users' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, dateOfBirth, role, totalSessions, remainingSessions } = body;

    // Validate required fields
    if (!name || !email) {
      return NextResponse.json(
        { message: 'Name and email are required' },
        { status: 400 }
      );
    }

    // For patients added by nurses, we don't need a password
    const totalSess = parseInt(totalSessions) || 0;
    const remainingSess = parseInt(remainingSessions) || totalSess;
    
    const patientData = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      email,
      phone: phone || '',
      dateOfBirth: dateOfBirth || '',
      role: role || 'patient',
      totalSessions: totalSess,
      remainingSessions: remainingSess,
      password: 'nurse_added_patient', // Placeholder password for patients added by nurses
      createdAt: new Date().toISOString(),
      createdBy: 'nurse'
    };

    console.log('Debug - Creating patient with sessions:', {
      name,
      email,
      totalSessions: totalSess,
      remainingSessions: remainingSess
    });

    // Check if user already exists
    const existingUsers = await db.getAllUsers();
    const existingUser = existingUsers.find(user => user.email === email);
    
    if (existingUser) {
      return NextResponse.json(
        { message: 'Patient with this email already exists' },
        { status: 400 }
      );
    }

    // Create the patient
    const newPatient = await db.createUser(patientData);
    
    // Remove password from response
    const { password, ...safePatient } = newPatient;

    return NextResponse.json(safePatient, { status: 201 });
  } catch (error) {
    console.error('Error creating patient:', error);
    return NextResponse.json(
      { message: 'Error creating patient' },
      { status: 500 }
    );
  }
}