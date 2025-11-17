import { NextRequest, NextResponse } from 'next/server';
import { GoogleSheetsService } from '@/lib/google-sheets';
import { PatientPackage } from '@/types';

const sheetsService = GoogleSheetsService.getInstance();

export async function POST(request: NextRequest) {
  try {
    const assignmentData = await request.json();
    
    console.log('📦 Assigning package to patient:', assignmentData);

    // Validate required fields
    const requiredFields = [
      'packageId', 'patientId', 'patientName', 'totalPrice', 
      'paidAmount', 'startDate', 'assignedBy', 'assignedByName'
    ];
    const missingFields = requiredFields.filter(field => !assignmentData[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    // Get package details
    const packages = await sheetsService.getPackages();
    const packageData = packages.find((p: any) => p.id === assignmentData.packageId);
    
    if (!packageData) {
      return NextResponse.json(
        { error: 'Package not found' },
        { status: 404 }
      );
    }

    // Create patient package assignment
    const paidAmount = parseFloat(assignmentData.paidAmount);
    const totalPrice = parseFloat(assignmentData.totalPrice);
    const discount = parseFloat(assignmentData.discount || '0');
    const unpaidAmount = totalPrice - paidAmount;

    const patientPackage: Omit<PatientPackage, 'id'> = {
      packageId: assignmentData.packageId,
      packageName: packageData.name,
      patientId: assignmentData.patientId,
      patientName: assignmentData.patientName,
      totalUnits: packageData.totalUnits,
      consumedUnits: 0, // Initially no sessions consumed
      remainingUnits: packageData.totalUnits, // All sessions remaining
      totalPrice,
      paidAmount,
      unpaidAmount,
      discount,
      startDate: new Date(assignmentData.startDate),
      endDate: assignmentData.endDate ? new Date(assignmentData.endDate) : undefined,
      status: 'active',
      assignedBy: assignmentData.assignedBy,
      assignedByName: assignmentData.assignedByName,
      doctorId: packageData.doctorId,
      doctorName: packageData.doctorName,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Create patient package assignment
    const createdPatientPackage = await sheetsService.createPatientPackage(patientPackage);
    
    console.log('✅ Package assigned successfully to patient:', createdPatientPackage.id);
    return NextResponse.json(createdPatientPackage, { status: 201 });
  } catch (error) {
    console.error('❌ Error assigning package:', error);
    return NextResponse.json(
      { error: 'Failed to assign package' },
      { status: 500 }
    );
  }
}