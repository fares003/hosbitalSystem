'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Patient, PatientPackage, Session, Package } from '@/types';

// Assign Package Modal Component
function AssignPackageModal({ 
  isOpen,
  onClose, 
  onSuccess, 
  patient 
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  patient: Patient;
}) {
  const [loading, setLoading] = useState(false);
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [assignmentData, setAssignmentData] = useState({
    paidAmount: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    discount: ''
  });

  // Fetch available packages
  const fetchPackages = async () => {
    try {
      const response = await fetch('/api/packages');
      if (!response.ok) throw new Error('Failed to fetch packages');
      const data = await response.json();
      setPackages(data.filter((pkg: Package) => pkg.status === 'active'));
    } catch (error) {
      console.error('Error fetching packages:', error);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchPackages();
    }
  }, [isOpen]);

  // Calculate totals when package or discount changes
  const calculateTotals = () => {
    if (!selectedPackage) return { total: 0, discountAmount: 0, finalPrice: 0 };
    
    const discount = parseFloat(assignmentData.discount) || selectedPackage.discount || 0;
    const total = selectedPackage.price;
    const discountAmount = discount;
    const finalPrice = total - discountAmount;
    
    return { total, discountAmount, finalPrice };
  };

  const { total, discountAmount, finalPrice } = calculateTotals();
  const paidAmount = parseFloat(assignmentData.paidAmount) || 0;
  const unpaidAmount = Math.max(0, finalPrice - paidAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage) {
      alert('Please select a package');
      return;
    }

    if (paidAmount > finalPrice) {
      alert('Paid amount cannot exceed the total price');
      return;
    }

    setLoading(true);

    try {
      // Get current user info (in real app, this would come from auth)
      const currentUser = {
        id: 'nurse_123',
        name: 'Current Nurse'
      };

      const assignmentPayload = {
        packageId: selectedPackage.id,
        patientId: patient.id,
        patientName: patient.name,
        totalPrice: finalPrice,
        paidAmount: paidAmount,
        discount: discountAmount,
        startDate: assignmentData.startDate,
        endDate: assignmentData.endDate || undefined,
        assignedBy: currentUser.id,
        assignedByName: currentUser.name,
      };

      const response = await fetch('/api/packages/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(assignmentPayload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to assign package');
      }

      // Reset form
      setSelectedPackage(null);
      setAssignmentData({
        paidAmount: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        discount: ''
      });

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error assigning package:', error);
      alert(error instanceof Error ? error.message : 'Failed to assign package. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            Assign Package to {patient.name}
          </h2>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Package Selection */}
          <div>
            <Label htmlFor="package-select">Select Package *</Label>
            <div className="mt-2 space-y-3">
              {packages.length === 0 ? (
                <p className="text-gray-500 text-sm">Loading packages...</p>
              ) : (
                packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedPackage?.id === pkg.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedPackage(pkg)}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{pkg.name}</h4>
                        <p className="text-sm text-gray-600">by {pkg.doctorName}</p>
                        {pkg.description && (
                          <p className="text-sm text-gray-500 mt-1">{pkg.description}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-green-600">
                          {pkg.price.toLocaleString()} EGP
                        </div>
                        <div className="text-sm text-blue-600">
                          {pkg.totalUnits} sessions
                        </div>
                        {(pkg.discount || 0) > 0 && (
                          <div className="text-xs text-red-600">
                            -{pkg.discount} EGP discount
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {selectedPackage && (
            <>
              {/* Date Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start-date">Start Date *</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={assignmentData.startDate}
                    onChange={(e) => setAssignmentData({ 
                      ...assignmentData, 
                      startDate: e.target.value 
                    })}
                    required
                    disabled={loading}
                  />
                </div>
                <div>
                  <Label htmlFor="end-date">End Date (Optional)</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={assignmentData.endDate}
                    onChange={(e) => setAssignmentData({ 
                      ...assignmentData, 
                      endDate: e.target.value 
                    })}
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Pricing Section */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Pricing Details</h4>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Package Price:</span>
                    <span className="font-medium">{total.toLocaleString()} EGP</span>
                  </div>
                  
                  <div>
                    <Label htmlFor="discount">Additional Discount (EGP)</Label>
                    <Input
                      id="discount"
                      type="number"
                      step="0.01"
                      value={assignmentData.discount}
                      onChange={(e) => setAssignmentData({ 
                        ...assignmentData, 
                        discount: e.target.value 
                      })}
                      placeholder="0.00"
                      disabled={loading}
                    />
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>Total Discount:</span>
                      <span>-{discountAmount.toLocaleString()} EGP</span>
                    </div>
                  )}

                  <div className="flex justify-between font-semibold text-lg border-t pt-3">
                    <span>Final Price:</span>
                    <span className="text-green-600">{finalPrice.toLocaleString()} EGP</span>
                  </div>

                  <div>
                    <Label htmlFor="paid-amount">Paid Amount *</Label>
                    <Input
                      id="paid-amount"
                      type="number"
                      step="0.01"
                      value={assignmentData.paidAmount}
                      onChange={(e) => setAssignmentData({ 
                        ...assignmentData, 
                        paidAmount: e.target.value 
                      })}
                      placeholder="0.00"
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Remaining Balance:</span>
                    <span className={`font-medium ${
                      unpaidAmount > 0 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {unpaidAmount > 0 ? `${unpaidAmount.toLocaleString()} EGP` : 'Fully Paid'}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !selectedPackage}
              className="bg-orange-600 hover:bg-orange-700"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Assigning...
                </>
              ) : (
                '📦 Assign Package'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Add Session Modal Component
function AddSessionModal({ 
  isOpen,
  onClose, 
  onSuccess, 
  patient 
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  patient: Patient;
}) {
  const [loading, setLoading] = useState(false);
  const [sessionData, setSessionData] = useState({
    date: new Date().toISOString().split('T')[0],
    sessionType: 'therapy',
    doctorId: '',
    doctorName: '',
    duration: '60',
    notes: '',
    status: 'scheduled'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Get current user info (in real app, this would come from auth)
      const currentUser = {
        id: 'nurse_123',
        name: 'Current Nurse'
      };

      const sessionPayload = {
        ...sessionData,
        patientId: patient.id,
        patientName: patient.name,
        duration: parseInt(sessionData.duration),
        createdBy: currentUser.id,
        createdByName: currentUser.name,
      };

      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sessionPayload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create session');
      }

      // Reset form
      setSessionData({
        date: new Date().toISOString().split('T')[0],
        sessionType: 'therapy',
        doctorId: '',
        doctorName: '',
        duration: '60',
        notes: '',
        status: 'scheduled'
      });

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error creating session:', error);
      alert(error instanceof Error ? error.message : 'Failed to create session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            Add Session for {patient.name}
          </h2>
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
            <Label htmlFor="session-date">Session Date *</Label>
            <Input
              id="session-date"
              type="date"
              value={sessionData.date}
              onChange={(e) => setSessionData({ ...sessionData, date: e.target.value })}
              required
              disabled={loading}
            />
          </div>

          <div>
            <Label htmlFor="session-type">Session Type *</Label>
            <select
              id="session-type"
              value={sessionData.sessionType}
              onChange={(e) => setSessionData({ ...sessionData, sessionType: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={loading}
            >
              <option value="therapy">Therapy</option>
              <option value="consultation">Consultation</option>
              <option value="followup">Follow-up</option>
              <option value="assessment">Assessment</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="doctor-id">Doctor ID *</Label>
              <Input
                id="doctor-id"
                type="text"
                value={sessionData.doctorId}
                onChange={(e) => setSessionData({ ...sessionData, doctorId: e.target.value })}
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
                value={sessionData.doctorName}
                onChange={(e) => setSessionData({ ...sessionData, doctorName: e.target.value })}
                required
                placeholder="Dr. Smith"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="duration">Duration (minutes) *</Label>
            <Input
              id="duration"
              type="number"
              min="15"
              step="15"
              value={sessionData.duration}
              onChange={(e) => setSessionData({ ...sessionData, duration: e.target.value })}
              required
              disabled={loading}
            />
          </div>

          <div>
            <Label htmlFor="status">Status *</Label>
            <select
              id="status"
              value={sessionData.status}
              onChange={(e) => setSessionData({ ...sessionData, status: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={loading}
            >
              <option value="scheduled">Scheduled</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <Label htmlFor="notes">Session Notes</Label>
            <textarea
              id="notes"
              value={sessionData.notes}
              onChange={(e) => setSessionData({ ...sessionData, notes: e.target.value })}
              placeholder="Session details, observations, treatment notes..."
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows={4}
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
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </>
              ) : (
                '📅 Add Session'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface PatientDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function PatientDetailPage({ params }: PatientDetailPageProps) {
  const router = useRouter();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [patientPackages, setPatientPackages] = useState<PatientPackage[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [patientId, setPatientId] = useState<string>('');
  const [showAssignPackageModal, setShowAssignPackageModal] = useState(false);
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);

  // Extract patient ID from params
  useEffect(() => {
    const getPatientId = async () => {
      const { id } = await params;
      setPatientId(id);
    };
    getPatientId();
  }, [params]);

  // Fetch patient details
  const fetchPatientDetails = useCallback(async () => {
    if (!patientId) return;
    
    try {
      setLoading(true);
      
      // Fetch patient info
      const usersResponse = await fetch('/api/users');
      if (!usersResponse.ok) {
        throw new Error(`Failed to fetch users: ${usersResponse.status} ${usersResponse.statusText}`);
      }
      
      const users = await usersResponse.json();
      
      // Ensure users is an array
      if (!Array.isArray(users)) {
        console.error('Users response is not an array:', users);
        throw new Error('Invalid users data format - received: ' + typeof users);
      }
      
      const patientData = users.find((user: any) => user.id === patientId);
      
      if (!patientData) {
        throw new Error('Patient not found');
      }
      
      setPatient(patientData);
      
      // Fetch patient packages
      try {
        const packagesResponse = await fetch(`/api/patients/${patientId}/packages`);
        if (packagesResponse.ok) {
          const packagesData = await packagesResponse.json();
          setPatientPackages(packagesData);
        } else {
          console.warn('Failed to fetch patient packages');
          setPatientPackages([]);
        }
      } catch (error) {
        console.error('Error fetching patient packages:', error);
        setPatientPackages([]);
      }
      
      // Fetch patient sessions
      try {
        const sessionsResponse = await fetch(`/api/patients/${patientId}/sessions`);
        if (sessionsResponse.ok) {
          const sessionsData = await sessionsResponse.json();
          setSessions(sessionsData);
        } else {
          console.warn('Failed to fetch patient sessions');
          setSessions([]);
        }
      } catch (error) {
        console.error('Error fetching patient sessions:', error);
        setSessions([]);
      }
      
    } catch (error) {
      console.error('Error fetching patient details:', error);
      // If it's a "patient not found" error, set patient to null
      // Otherwise, we might want to show a different error state
      if (error instanceof Error && error.message === 'Patient not found') {
        setPatient(null);
      } else {
        // For other errors, we could set an error state
        setPatient(null);
      }
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchPatientDetails();
  }, [fetchPatientDetails]);

  // Modal success handlers
  const handleAssignPackageSuccess = () => {
    fetchPatientDetails(); // Refresh patient data
  };

  const handleAddSessionSuccess = () => {
    fetchPatientDetails(); // Refresh patient data
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-gray-600">Loading patient details...</p>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Patient Not Found</h2>
          <p className="text-gray-600 mb-6">The patient you're looking for doesn't exist.</p>
          <div className="flex space-x-3 justify-center">
            <Button 
              onClick={() => router.push('/')}
              variant="outline"
            >
              🏠 Home
            </Button>
            <Button onClick={() => router.push('/dashboard/nurse')}>
              ← Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Calculate total package value and payments
  const totalPackageValue = patientPackages.reduce((sum, pkg) => sum + pkg.totalPrice, 0);
  const totalPaid = patientPackages.reduce((sum, pkg) => sum + pkg.paidAmount, 0);
  const totalUnpaid = patientPackages.reduce((sum, pkg) => sum + pkg.unpaidAmount, 0);
  const totalPackageSessions = patientPackages.reduce((sum, pkg) => sum + pkg.totalUnits, 0);
  const totalConsumedSessions = patientPackages.reduce((sum, pkg) => sum + pkg.consumedUnits, 0);
  const totalRemainingSessions = patientPackages.reduce((sum, pkg) => sum + pkg.remainingUnits, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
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
                  <h1 className="text-3xl font-bold text-gray-900">{patient.name}</h1>
                  <p className="mt-2 text-sm text-gray-600">
                    Patient ID: {patient.id} • Role: {patient.role}
                  </p>
                </div>
              </div>
              <div className="flex space-x-3">
                <Button
                  onClick={() => setShowAssignPackageModal(true)}
                  className="bg-orange-600 hover:bg-orange-700"
                >
                  📦 Assign Package
                </Button>
                <Button
                  onClick={() => setShowAddSessionModal(true)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  + Add Session
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Patient Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Contact Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <span className="font-medium text-gray-700">Phone:</span>
                <p className="text-gray-900">{patient.phone}</p>
              </div>
              {patient.email && (
                <div>
                  <span className="font-medium text-gray-700">Email:</span>
                  <p className="text-gray-900">{patient.email}</p>
                </div>
              )}
              {patient.address && (
                <div>
                  <span className="font-medium text-gray-700">Address:</span>
                  <p className="text-gray-900">{patient.address}</p>
                </div>
              )}
              {patient.emergencyContact && (
                <div>
                  <span className="font-medium text-gray-700">Emergency Contact:</span>
                  <p className="text-gray-900">{patient.emergencyContact}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Session Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Session Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-medium text-gray-700">Total Sessions:</span>
                  <p className="text-2xl font-bold text-blue-600">{patient.totalSessions || 0}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Remaining:</span>
                  <p className={`text-2xl font-bold ${
                    (patient.remainingSessions || 0) > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {patient.remainingSessions || 0}
                  </p>
                </div>
              </div>
              <div>
                <span className="font-medium text-gray-700">From Packages:</span>
                <p className="text-gray-900">
                  {totalPackageSessions} total • {totalConsumedSessions} used • {totalRemainingSessions} remaining
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Package Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Package Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <span className="font-medium text-gray-700">Active Packages:</span>
                <p className="text-2xl font-bold text-purple-600">
                  {patientPackages.filter(pkg => pkg.status === 'active').length}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-700">Total Value:</span>
                  <p className="text-lg font-semibold text-green-600">
                    {totalPackageValue.toLocaleString()} EGP
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">Balance:</span>
                  <p className={`text-lg font-semibold ${
                    totalUnpaid > 0 ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {totalUnpaid > 0 ? `${totalUnpaid.toLocaleString()} EGP` : 'Paid'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Packages Section */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Packages</CardTitle>
              <Button
                onClick={() => setShowAssignPackageModal(true)}
                className="bg-orange-600 hover:bg-orange-700"
                size="sm"
              >
                + Assign New Package
              </Button>
            </div>
            <CardDescription>
              All packages assigned to this patient
            </CardDescription>
          </CardHeader>
          <CardContent>
            {patientPackages.length === 0 ? (
              <div className="text-center py-12">
                <div className="max-w-md mx-auto">
                  <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m13-8l-2-2m0 0l-2 2m2-2v6" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No packages assigned</h3>
                  <p className="text-gray-600 mb-4">
                    This patient doesn't have any packages yet. Assign a package to get started.
                  </p>
                  <Button
                    onClick={() => setShowAssignPackageModal(true)}
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    📦 Assign First Package
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {patientPackages.map((pkg) => (
                  <Card key={pkg.id} className="border-2">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{pkg.packageName}</CardTitle>
                          <CardDescription>
                            Assigned by {pkg.assignedByName} • {pkg.doctorName}
                          </CardDescription>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          pkg.status === 'active' ? 'bg-green-100 text-green-800' :
                          pkg.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                          pkg.status === 'expired' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {pkg.status}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {/* Progress Bar */}
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Session Progress</span>
                            <span>{pkg.consumedUnits}/{pkg.totalUnits}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${(pkg.consumedUnits / pkg.totalUnits) * 100}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-gray-700">Remaining:</span>
                            <p className="text-green-600 font-semibold">{pkg.remainingUnits} sessions</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Total Price:</span>
                            <p className="text-gray-900 font-semibold">{pkg.totalPrice.toLocaleString()} EGP</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-gray-700">Paid:</span>
                            <p className="text-green-600 font-semibold">{pkg.paidAmount.toLocaleString()} EGP</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">Balance:</span>
                            <p className={`font-semibold ${
                              pkg.unpaidAmount > 0 ? 'text-red-600' : 'text-green-600'
                            }`}>
                              {pkg.unpaidAmount > 0 ? `${pkg.unpaidAmount.toLocaleString()} EGP` : 'Paid'}
                            </p>
                          </div>
                        </div>

                        <div className="text-xs text-gray-500">
                          <div>Start Date: {new Date(pkg.startDate).toLocaleDateString()}</div>
                          {pkg.endDate && (
                            <div>End Date: {new Date(pkg.endDate).toLocaleDateString()}</div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sessions Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Session History</CardTitle>
              <Button
                onClick={() => setShowAddSessionModal(true)}
                className="bg-green-600 hover:bg-green-700"
                size="sm"
              >
                + Add Session
              </Button>
            </div>
            <CardDescription>
              All sessions for this patient
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
              <div className="text-center py-12">
                <div className="max-w-md mx-auto">
                  <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions recorded</h3>
                  <p className="text-gray-600 mb-4">
                    This patient doesn't have any sessions yet. Schedule or add a session to get started.
                  </p>
                  <Button
                    onClick={() => setShowAddSessionModal(true)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    📅 Add First Session
                  </Button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Date</th>
                      <th className="text-left p-4 font-medium">Type</th>
                      <th className="text-left p-4 font-medium">Doctor</th>
                      <th className="text-left p-4 font-medium">Status</th>
                      <th className="text-left p-4 font-medium">Duration</th>
                      <th className="text-left p-4 font-medium">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((session) => (
                      <tr key={session.id} className="border-b hover:bg-gray-50">
                        <td className="p-4">
                          {new Date(session.date).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <span className="capitalize">{session.sessionType}</span>
                        </td>
                        <td className="p-4">{session.doctorName}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded text-sm font-medium ${
                            session.status === 'completed' ? 'bg-green-100 text-green-800' :
                            session.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                            session.status === 'scheduled' ? 'bg-yellow-100 text-yellow-800' :
                            session.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {session.status}
                          </span>
                        </td>
                        <td className="p-4">{session.duration} min</td>
                        <td className="p-4">
                          {session.notes ? (
                            <span className="text-sm">{session.notes.slice(0, 50)}{session.notes.length > 50 ? '...' : ''}</span>
                          ) : (
                            <span className="text-gray-400">No notes</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Assign Package Modal */}
      {patient && (
        <AssignPackageModal
          isOpen={showAssignPackageModal}
          onClose={() => setShowAssignPackageModal(false)}
          onSuccess={handleAssignPackageSuccess}
          patient={patient}
        />
      )}

      {/* Add Session Modal */}
      {patient && (
        <AddSessionModal
          isOpen={showAddSessionModal}
          onClose={() => setShowAddSessionModal(false)}
          onSuccess={handleAddSessionSuccess}
          patient={patient}
        />
      )}
    </div>
  );
}