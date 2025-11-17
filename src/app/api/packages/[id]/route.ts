import { NextRequest, NextResponse } from 'next/server';
import { GoogleSheetsService } from '@/lib/google-sheets';

const sheetsService = GoogleSheetsService.getInstance();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: packageId } = await params;
    console.log('📦 Fetching package:', packageId);

    const packages = await sheetsService.getPackages();
    const packageData = packages.find((p: any) => p.id === packageId);

    if (!packageData) {
      return NextResponse.json(
        { error: 'Package not found' },
        { status: 404 }
      );
    }

    console.log('✅ Package found:', packageData.name);
    return NextResponse.json(packageData);
  } catch (error) {
    console.error('❌ Error fetching package:', error);
    return NextResponse.json(
      { error: 'Failed to fetch package' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: packageId } = await params;
    const updateData = await request.json();
    
    // Force recompilation - fixed params handling
    console.log('📦 Updating package:', packageId, updateData);

    const {
      name,
      price,
      discount = 0,
      doctorId,
      doctorName,
      totalUnits,
      description = '',
      validityDays,
      status = 'active'
    } = updateData;

    // Validate required fields
    if (!name || !price || !doctorId || !doctorName || !totalUnits) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get current packages to find the one to update
    const packages = await sheetsService.getPackages();
    const packageIndex = packages.findIndex((pkg: any) => pkg.id === packageId);
    
    if (packageIndex === -1) {
      return NextResponse.json(
        { error: 'Package not found' },
        { status: 404 }
      );
    }

    const existingPackage = packages[packageIndex];

    // Create updated package data
    const updatedPackageData = {
      id: packageId,
      name,
      price: Number(price),
      discount: Number(discount),
      doctorId,
      doctorName,
      totalUnits: Number(totalUnits),
      description,
      validityDays: validityDays ? Number(validityDays) : undefined,
      createdBy: existingPackage.createdBy,
      createdByName: existingPackage.createdByName,
      createdAt: existingPackage.createdAt,
      updatedAt: new Date(),
      status
    };

    // Use the update method from GoogleSheetsService
    await sheetsService.updatePackage(packageId, updatedPackageData);

    console.log('✅ Package updated successfully:', updatedPackageData.name);
    return NextResponse.json(updatedPackageData);
  } catch (error) {
    console.error('❌ Error updating package:', error);
    return NextResponse.json(
      { error: 'Failed to update package' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: packageId } = await params;
    console.log('📦 Deleting package:', packageId);

    // For now, return not implemented
    return NextResponse.json(
      { error: 'Package deletion not implemented yet' },
      { status: 501 }
    );
  } catch (error) {
    console.error('❌ Error deleting package:', error);
    return NextResponse.json(
      { error: 'Failed to delete package' },
      { status: 500 }
    );
  }
}