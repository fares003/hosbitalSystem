import { NextRequest, NextResponse } from 'next/server';
import { GoogleSheetsService } from '@/lib/google-sheets';
import { Package } from '@/types';

const sheetsService = GoogleSheetsService.getInstance();

export async function GET() {
  try {
    console.log('📦 Fetching all packages...');
    const packages = await sheetsService.getPackages();
    
    console.log(`✅ Retrieved ${packages.length} packages`);
    return NextResponse.json(packages);
  } catch (error) {
    console.error('❌ Error fetching packages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch packages' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const packageData = await request.json();
    
    console.log('📦 Creating new package:', packageData);

    // Validate required fields
    const requiredFields = ['name', 'price', 'doctorId', 'doctorName', 'createdBy', 'createdByName', 'totalUnits'];
    const missingFields = requiredFields.filter(field => !packageData[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    // Create package object
    const newPackage: Omit<Package, 'id'> = {
      name: packageData.name.trim(),
      price: parseFloat(packageData.price),
      discount: packageData.discount ? parseFloat(packageData.discount) : 0,
      doctorId: packageData.doctorId,
      doctorName: packageData.doctorName,
      createdBy: packageData.createdBy,
      createdByName: packageData.createdByName,
      status: packageData.status || 'active',
      totalUnits: parseInt(packageData.totalUnits),
      description: packageData.description || '',
      validityDays: packageData.validityDays ? parseInt(packageData.validityDays) : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Create package
    const createdPackage = await sheetsService.createPackage(newPackage);
    
    console.log('✅ Package created successfully:', createdPackage.id);
    return NextResponse.json(createdPackage, { status: 201 });
  } catch (error) {
    console.error('❌ Error creating package:', error);
    return NextResponse.json(
      { error: 'Failed to create package' },
      { status: 500 }
    );
  }
}