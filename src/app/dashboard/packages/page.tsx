'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Package } from '@/types';

// Add Package Modal Component
function AddPackageModal({ 
  isOpen, 
  onClose, 
  onSuccess 
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [newPackage, setNewPackage] = useState({
    name: '',
    price: '',
    discount: '',
    doctorId: '',
    doctorName: '',
    totalUnits: '',
    description: '',
    validityDays: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Get current user info (in real app, this would come from auth)
      const currentUser = {
        id: 'user_123',
        name: 'Current User'
      };

      const packageData = {
        ...newPackage,
        price: parseFloat(newPackage.price),
        discount: newPackage.discount ? parseFloat(newPackage.discount) : 0,
        totalUnits: parseInt(newPackage.totalUnits),
        validityDays: newPackage.validityDays ? parseInt(newPackage.validityDays) : null,
        createdBy: currentUser.id,
        createdByName: currentUser.name,
        status: 'active'
      };

      const response = await fetch('/api/packages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(packageData),
      });

      if (!response.ok) {
        throw new Error('Failed to create package');
      }

      setNewPackage({
        name: '',
        price: '',
        discount: '',
        doctorId: '',
        doctorName: '',
        totalUnits: '',
        description: '',
        validityDays: '',
      });

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error creating package:', error);
      alert('Failed to create package. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Create New Package</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={loading}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <Label htmlFor="package-name">Package Name *</Label>
            <Input
              id="package-name"
              type="text"
              value={newPackage.name}
              onChange={(e) => setNewPackage({ ...newPackage, name: e.target.value })}
              required
              placeholder="e.g., Basic Therapy Package"
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="package-price">Price (EGP) *</Label>
              <Input
                id="package-price"
                type="number"
                step="0.01"
                value={newPackage.price}
                onChange={(e) => setNewPackage({ ...newPackage, price: e.target.value })}
                required
                placeholder="0.00"
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="package-discount">Discount (EGP)</Label>
              <Input
                id="package-discount"
                type="number"
                step="0.01"
                value={newPackage.discount}
                onChange={(e) => setNewPackage({ ...newPackage, discount: e.target.value })}
                placeholder="0.00"
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="doctor-id">Doctor ID *</Label>
              <Input
                id="doctor-id"
                type="text"
                value={newPackage.doctorId}
                onChange={(e) => setNewPackage({ ...newPackage, doctorId: e.target.value })}
                required
                placeholder="doc_123"
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="doctor-name">Doctor Name *</Label>
              <Input
                id="doctor-name"
                type="text"
                value={newPackage.doctorName}
                onChange={(e) => setNewPackage({ ...newPackage, doctorName: e.target.value })}
                required
                placeholder="Dr. Smith"
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="total-units">Total Sessions *</Label>
              <Input
                id="total-units"
                type="number"
                min="1"
                value={newPackage.totalUnits}
                onChange={(e) => setNewPackage({ ...newPackage, totalUnits: e.target.value })}
                required
                placeholder="10"
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="validity-days">Validity (Days)</Label>
              <Input
                id="validity-days"
                type="number"
                min="1"
                value={newPackage.validityDays}
                onChange={(e) => setNewPackage({ ...newPackage, validityDays: e.target.value })}
                placeholder="90"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="package-description">Description</Label>
            <textarea
              id="package-description"
              value={newPackage.description}
              onChange={(e) => setNewPackage({ ...newPackage, description: e.target.value })}
              placeholder="Package details and what's included..."
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </>
              ) : (
                '📦 Create Package'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Edit Package Modal Component
function EditPackageModal({ 
  isOpen, 
  onClose, 
  onSuccess,
  packageToEdit 
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  packageToEdit: Package | null;
}) {
  const [loading, setLoading] = useState(false);
  const [editPackage, setEditPackage] = useState({
    name: '',
    price: '',
    discount: '',
    doctorId: '',
    doctorName: '',
    totalUnits: '',
    description: '',
    validityDays: '',
    status: 'active'
  });

  // Pre-fill form when package changes
  useEffect(() => {
    if (packageToEdit) {
      setEditPackage({
        name: packageToEdit.name,
        price: packageToEdit.price.toString(),
        discount: (packageToEdit.discount || 0).toString(),
        doctorId: packageToEdit.doctorId,
        doctorName: packageToEdit.doctorName,
        totalUnits: packageToEdit.totalUnits.toString(),
        description: packageToEdit.description || '',
        validityDays: packageToEdit.validityDays?.toString() || '',
        status: packageToEdit.status
      });
    }
  }, [packageToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageToEdit) return;

    setLoading(true);

    try {
      const packageData = {
        ...editPackage,
        price: parseFloat(editPackage.price),
        discount: editPackage.discount ? parseFloat(editPackage.discount) : 0,
        totalUnits: parseInt(editPackage.totalUnits),
        validityDays: editPackage.validityDays ? parseInt(editPackage.validityDays) : undefined,
      };

      const response = await fetch(`/api/packages/${packageToEdit.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(packageData),
      });

      if (!response.ok) {
        throw new Error('Failed to update package');
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error updating package:', error);
      alert('Failed to update package. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !packageToEdit) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Edit Package</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={loading}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <Label htmlFor="edit-package-name">Package Name *</Label>
            <Input
              id="edit-package-name"
              type="text"
              value={editPackage.name}
              onChange={(e) => setEditPackage({ ...editPackage, name: e.target.value })}
              required
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="edit-package-price">Price (EGP) *</Label>
              <Input
                id="edit-package-price"
                type="number"
                step="0.01"
                value={editPackage.price}
                onChange={(e) => setEditPackage({ ...editPackage, price: e.target.value })}
                required
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="edit-package-discount">Discount (EGP)</Label>
              <Input
                id="edit-package-discount"
                type="number"
                step="0.01"
                value={editPackage.discount}
                onChange={(e) => setEditPackage({ ...editPackage, discount: e.target.value })}
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="edit-doctor-id">Doctor ID *</Label>
              <Input
                id="edit-doctor-id"
                type="text"
                value={editPackage.doctorId}
                onChange={(e) => setEditPackage({ ...editPackage, doctorId: e.target.value })}
                required
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="edit-doctor-name">Doctor Name *</Label>
              <Input
                id="edit-doctor-name"
                type="text"
                value={editPackage.doctorName}
                onChange={(e) => setEditPackage({ ...editPackage, doctorName: e.target.value })}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="edit-total-units">Total Sessions *</Label>
              <Input
                id="edit-total-units"
                type="number"
                min="1"
                value={editPackage.totalUnits}
                onChange={(e) => setEditPackage({ ...editPackage, totalUnits: e.target.value })}
                required
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="edit-validity-days">Validity (Days)</Label>
              <Input
                id="edit-validity-days"
                type="number"
                min="1"
                value={editPackage.validityDays}
                onChange={(e) => setEditPackage({ ...editPackage, validityDays: e.target.value })}
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="edit-status">Status *</Label>
            <select
              id="edit-status"
              value={editPackage.status}
              onChange={(e) => setEditPackage({ ...editPackage, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={loading}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <Label htmlFor="edit-package-description">Description</Label>
            <textarea
              id="edit-package-description"
              value={editPackage.description}
              onChange={(e) => setEditPackage({ ...editPackage, description: e.target.value })}
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Updating...
                </>
              ) : (
                '✏️ Update Package'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function PackagesPage() {
  const router = useRouter();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [packageToEdit, setPackageToEdit] = useState<Package | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Fetch packages
  const fetchPackages = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/packages');
      if (!response.ok) {
        throw new Error('Failed to fetch packages');
      }
      const data = await response.json();
      setPackages(data);
    } catch (error) {
      console.error('Error fetching packages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  // Edit package handlers
  const handleEditClick = (pkg: Package) => {
    setPackageToEdit(pkg);
    setShowEditModal(true);
  };

  const handleEditSuccess = () => {
    fetchPackages();
    setShowEditModal(false);
    setPackageToEdit(null);
  };

  const handleEditModalClose = () => {
    setShowEditModal(false);
    setPackageToEdit(null);
  };

  // Filter packages
  const filteredPackages = packages.filter(pkg => {
    const matchesSearch = pkg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pkg.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pkg.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || pkg.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="flex space-x-2">
                  <Button
                    onClick={() => router.push('/')}
                    variant="outline"
                    size="sm"
                  >
                    🏠 Home
                  </Button>
                  <Button
                    onClick={() => router.push('/dashboard/nurse')}
                    variant="outline"
                    size="sm"
                  >
                    ← Dashboard
                  </Button>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Package Management</h1>
                  <p className="mt-2 text-sm text-gray-600">
                    Create and manage therapy packages for your patients
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setShowAddModal(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add New Package
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="search">Search Packages</Label>
              <Input
                id="search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, doctor, or description..."
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="status">Status Filter</Label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>

        {/* Packages Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <svg className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-gray-600">Loading packages...</p>
            </div>
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m13-8l-2-2m0 0l-2 2m2-2v6" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No packages found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || statusFilter !== 'all' ? 'Try adjusting your search or filters.' : 'Get started by creating your first package.'}
              </p>
              {!searchTerm && statusFilter === 'all' && (
                <Button onClick={() => setShowAddModal(true)} className="bg-blue-600 hover:bg-blue-700">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Create First Package
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map((pkg) => (
              <Card key={pkg.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{pkg.name}</CardTitle>
                      <CardDescription className="mt-1">
                        by {pkg.doctorName}
                      </CardDescription>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      pkg.status === 'active' ? 'bg-green-100 text-green-800' :
                      pkg.status === 'inactive' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {pkg.status}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pkg.description && (
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {pkg.description}
                      </p>
                    )}
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-900">Price:</span>
                        <div className="flex items-center gap-1">
                          <span className="text-green-600 font-semibold">
                            {pkg.price.toLocaleString()} EGP
                          </span>
                          {(pkg.discount || 0) > 0 && (
                            <span className="text-red-500 text-xs">
                              (-{pkg.discount} EGP)
                            </span>
                          )}
                        </div>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">Sessions:</span>
                        <p className="text-blue-600 font-semibold">{pkg.totalUnits}</p>
                      </div>
                    </div>

                    {pkg.validityDays && (
                      <div className="text-sm">
                        <span className="font-medium text-gray-900">Validity:</span>
                        <p className="text-gray-600">{pkg.validityDays} days</p>
                      </div>
                    )}

                    <div className="text-xs text-gray-500">
                      Created by {pkg.createdByName} on {new Date(pkg.createdAt).toLocaleDateString()}
                    </div>

                    <div className="flex space-x-2 pt-3">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => handleEditClick(pkg)}
                      >
                        ✏️ Edit
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        📋 Assign
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add Package Modal */}
      <AddPackageModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={fetchPackages}
      />
      
      {/* Edit Package Modal */}
      <EditPackageModal
        isOpen={showEditModal}
        onClose={handleEditModalClose}
        onSuccess={handleEditSuccess}
        packageToEdit={packageToEdit}
      />
    </div>
  );
}