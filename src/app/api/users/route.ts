import { NextRequest, NextResponse } from 'next/server';
import { db, GoogleSheetsService } from '@/lib/google-sheets';

const sheetsService = GoogleSheetsService.getInstance();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const includePackages = searchParams.get('includePackages') === 'true';
    
    const users = await db.getAllUsers();
    
    // Filter by role if specified
    const filteredUsers = role 
      ? users.filter(user => user.role === role)
      : users;

    // Only include package information if explicitly requested
    if (includePackages && role === 'patient') {
      const usersWithPackages = await Promise.all(
        filteredUsers.map(async (user) => {
          const { password, ...safeUser } = user;
          
          try {
            const patientPackages = await sheetsService.getPatientPackages(user.id);
            return {
              ...safeUser,
              packages: patientPackages.map(pkg => ({
                id: pkg.id,
                packageName: pkg.packageName,
                remainingUnits: pkg.remainingUnits,
                totalUnits: pkg.totalUnits,
                status: pkg.status
              }))
            };
          } catch (error) {
            console.error(`Error fetching packages for patient ${user.id}:`, error);
            return { ...safeUser, packages: [] };
          }
        })
      );
      return NextResponse.json(usersWithPackages);
    } else {
      // Return users without packages to reduce API calls
      const safeUsers = filteredUsers.map(user => {
        const { password, ...safeUser } = user;
        return safeUser;
      });
      return NextResponse.json(safeUsers);
    }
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
    const { name, phone, email, dateOfBirth, role, totalSessions, remainingSessions } = body;

    // Validate required fields
    if (!name || !phone) {
      return NextResponse.json(
        { message: 'Name and phone number are required' },
        { status: 400 }
      );
    }

    // Check if user already exists with this phone number
    const existingUser = await db.getUserByPhone(phone);
    
    if (existingUser) {
      return NextResponse.json(
        { message: 'A patient with this phone number already exists. Please use a different phone number.' },
        { status: 400 }
      );
    }

    // For patients added by nurses, we don't need a password
    const totalSess = parseInt(totalSessions) || 0;
    const remainingSess = parseInt(remainingSessions) || totalSess;
    
    const patientData = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      phone,
      email: email || '',
      dateOfBirth: dateOfBirth || '',
      role: role || 'patient',
      totalSessions: totalSess,
      remainingSessions: remainingSess,
      password: 'nurse_added_patient', // Placeholder password for patients added by nurses
      createdAt: new Date().toISOString(),
      createdBy: 'nurse'
    };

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