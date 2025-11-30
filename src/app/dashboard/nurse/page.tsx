'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Package } from '@/types';

interface Patient {
  id: string;
  name: string;
  phone: string;
  email?: string;
  totalSessions: number;
  remainingSessions: number;
  lastSessionDate?: string;
  packages?: Array<{
    id: string;
    packageName: string;
    remainingUnits: number;
    totalUnits: number;
    status: string;
  }>;
}

interface Session {
  id: string;
  patientId: string;
  date: string;
  status: string;
  sessionType: string;
}

// Add Patient Modal Component
function AddPatientModal({ 
  onClose, 
  onSuccess, 
  newPatient, 
  setNewPatient, 
  handleAddPatient 
}: {
  onClose: () => void;
  onSuccess: () => void;
  newPatient: any;
  setNewPatient: (patient: any) => void;
  handleAddPatient: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await handleAddPatient();
      onSuccess();
    } catch (error) {
      console.error('Error adding patient:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-r from-green-600 to-teal-500 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-white via-green-50 to-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-green-100">
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-teal-500 mb-2">
              Add New Patient
            </h2>
            <p className="text-gray-600">Register a new patient in the system</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Patient Name *
              </label>
              <input
                type="text"
                value={newPatient.name}
                onChange={(e) => setNewPatient({
                  ...newPatient,
                  name: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gradient-to-r from-white to-green-50 focus:ring-2 focus:ring-green-400 focus:border-transparent transition-colors"
                placeholder="Enter patient's full name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                value={newPatient.phone}
                onChange={(e) => setNewPatient({
                  ...newPatient,
                  phone: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gradient-to-r from-white to-blue-50 focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-colors"
                placeholder="Enter phone number"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={newPatient.email || ''}
                onChange={(e) => setNewPatient({
                  ...newPatient,
                  email: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gradient-to-r from-white to-green-50 focus:ring-2 focus:ring-green-400 focus:border-transparent transition-colors"
                placeholder="Enter email address"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Date of Birth
              </label>
              <input
                type="date"
                value={newPatient.dateOfBirth}
                onChange={(e) => setNewPatient({
                  ...newPatient,
                  dateOfBirth: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gradient-to-r from-white to-green-50 focus:ring-2 focus:ring-green-400 focus:border-transparent transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Initial Sessions to Allocate
              </label>
              <input
                type="number"
                value={newPatient.totalSessions}
                onChange={(e) => setNewPatient({
                  ...newPatient,
                  totalSessions: parseInt(e.target.value) || 0
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gradient-to-r from-white to-green-50 focus:ring-2 focus:ring-green-400 focus:border-transparent transition-colors"
                placeholder="Enter number of sessions"
                min="0"
              />
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 border border-gray-300 rounded-md hover:from-gray-200 hover:to-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-gradient-to-r from-green-600 to-teal-500 text-white rounded-md hover:from-green-700 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-green-300"
              >
                {loading ? 'Adding...' : 'Add Patient'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Add Session Modal Component
function AddSessionModal({ 
  patient, 
  onClose, 
  onSuccess 
}: { 
  patient: Patient; 
  onClose: () => void; 
  onSuccess: () => void; 
}) {
  const [sessionData, setSessionData] = useState({
    totalSessions: '',
    doctorName: '',
    sessionType: 'therapy',
    startDate: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const totalSessions = parseInt(sessionData.totalSessions);
      if (isNaN(totalSessions) || totalSessions <= 0) {
        alert('Please enter a valid number of sessions');
        return;
      }

      // Update patient's session count
      const response = await fetch('/api/users/update-sessions', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: patient.id,
          totalSessions: (patient.totalSessions || 0) + totalSessions,
          remainingSessions: (patient.remainingSessions || 0) + totalSessions
        }),
      });

      if (response.ok) {
        alert(`${totalSessions} sessions added successfully!`);
        onSuccess();
      } else {
        throw new Error('Failed to add sessions');
      }
    } catch (error) {
      console.error('Error adding sessions:', error);
      alert('Error adding sessions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Add Sessions for {patient.name}</h2>
            <p className="text-gray-600">Add therapy sessions for this patient</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Number of Sessions *
              </label>
              <input
                type="number"
                min="1"
                value={sessionData.totalSessions}
                onChange={(e) => setSessionData({
                  ...sessionData,
                  totalSessions: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="Enter number of sessions"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Doctor Name
              </label>
              <input
                type="text"
                value={sessionData.doctorName}
                onChange={(e) => setSessionData({
                  ...sessionData,
                  doctorName: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="Enter doctor's name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={sessionData.startDate}
                onChange={(e) => setSessionData({
                  ...sessionData,
                  startDate: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Session Type
              </label>
              <select
                value={sessionData.sessionType}
                onChange={(e) => setSessionData({
                  ...sessionData,
                  sessionType: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
              >
                <option value="therapy">Therapy</option>
                <option value="consultation">Consultation</option>
                <option value="treatment">Treatment</option>
                <option value="follow-up">Follow-up</option>
                <option value="assessment">Assessment</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Notes (Optional)
              </label>
              <textarea
                value={sessionData.notes}
                onChange={(e) => setSessionData({
                  ...sessionData,
                  notes: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                rows={3}
                placeholder="Enter session notes..."
              />
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {loading ? 'Adding...' : 'Add Sessions'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Dispatch Session Modal Component
function DispatchSessionModal({ 
  patient, 
  onClose, 
  onSuccess 
}: { 
  patient: Patient; 
  onClose: () => void; 
  onSuccess: () => void; 
}) {
  const [sessionData, setSessionData] = useState({
    doctorId: '',
    doctorName: '',
    nurseId: '',
    nurseName: '',
    date: '',
    time: '',
    duration: '60',
    sessionType: 'therapy',
    notes: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!sessionData.date || !sessionData.time) {
        alert('Please select date and time for the session');
        return;
      }

      if (!sessionData.doctorName || !sessionData.nurseName) {
        alert('Please enter doctor and nurse names');
        return;
      }

      // Combine date and time
      const sessionDateTime = new Date(`${sessionData.date}T${sessionData.time}`);

      const dispatchData = {
        patientId: patient.id,
        patientName: patient.name,
        doctorId: sessionData.doctorId || 'doctor_' + Date.now(),
        doctorName: sessionData.doctorName,
        nurseId: sessionData.nurseId || 'nurse_' + Date.now(),
        nurseName: sessionData.nurseName,
        date: sessionDateTime.toISOString(),
        duration: parseInt(sessionData.duration),
        sessionType: sessionData.sessionType,
        notes: sessionData.notes
      };

      // Create the session
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dispatchData),
      });

      if (response.ok) {
        alert('Session scheduled successfully!');
        onSuccess();
      } else {
        const errorData = await response.text();
        throw new Error(errorData);
      }
    } catch (error) {
      console.error('Error dispatching session:', error);
      alert('Error scheduling session: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  // Get current date and time for defaults
  const now = new Date();
  const currentDate = now.toISOString().split('T')[0];
  const currentTime = now.toTimeString().substring(0, 5);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-blue-900 mb-2">Dispatch Session for {patient.name}</h2>
            <p className="text-gray-600">Schedule a specific therapy session</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Session Date *
                </label>
                <input
                  type="date"
                  value={sessionData.date}
                  min={currentDate}
                  onChange={(e) => setSessionData({
                    ...sessionData,
                    date: e.target.value
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Session Time *
                </label>
                <input
                  type="time"
                  value={sessionData.time}
                  onChange={(e) => setSessionData({
                    ...sessionData,
                    time: e.target.value
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Doctor Name *
              </label>
              <input
                type="text"
                value={sessionData.doctorName}
                onChange={(e) => setSessionData({
                  ...sessionData,
                  doctorName: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="Enter assigned doctor's name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Nurse Name *
              </label>
              <input
                type="text"
                value={sessionData.nurseName}
                onChange={(e) => setSessionData({
                  ...sessionData,
                  nurseName: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="Enter assigned nurse's name"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Duration (minutes) *
                </label>
                <select
                  value={sessionData.duration}
                  onChange={(e) => setSessionData({
                    ...sessionData,
                    duration: e.target.value
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                  <option value="120">120 minutes</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Session Type *
                </label>
                <select
                  value={sessionData.sessionType}
                  onChange={(e) => setSessionData({
                    ...sessionData,
                    sessionType: e.target.value
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="therapy">Therapy</option>
                  <option value="consultation">Consultation</option>
                  <option value="treatment">Treatment</option>
                  <option value="follow-up">Follow-up</option>
                  <option value="assessment">Assessment</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Session Notes
              </label>
              <textarea
                value={sessionData.notes}
                onChange={(e) => setSessionData({
                  ...sessionData,
                  notes: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                rows={3}
                placeholder="Enter session preparation notes or special instructions..."
              />
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {loading ? 'Scheduling...' : 'Dispatch Session'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Package Assignment Modal Component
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

// Delete Confirmation Modal Component
function DeleteConfirmationModal({ 
  patient, 
  onClose, 
  onSuccess 
}: { 
  patient: Patient; 
  onClose: () => void; 
  onSuccess: () => void; 
}) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);

    try {
      const response = await fetch(`/api/users/${patient.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        alert('✅ Patient deleted successfully!');
        onSuccess();
        onClose();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete patient');
      }
    } catch (error) {
      console.error('Error deleting patient:', error);
      alert('❌ Error deleting patient: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-red-600 mb-2">Delete Patient</h3>
            <p className="text-gray-700">
              Are you sure you want to delete <strong>{patient.name}</strong>? 
              This action cannot be undone and will remove all patient data including sessions and packages.
            </p>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Deleting...
                </>
              ) : (
                '🗑️ Delete Patient'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NurseDashboard() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    sessionStatus: 'all', // all, no-sessions, has-sessions, low-sessions
    todaySessions: 'all', // all, has-today, no-today
    remainingSessions: 'all', // all, none, low, medium, high
    sortBy: 'name', // name, phone, email, totalSessions, remainingSessions, lastSession
    sortOrder: 'asc' // asc, desc
  });
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [showDispatchSessionModal, setShowDispatchSessionModal] = useState(false);
  const [showAssignPackageModal, setShowAssignPackageModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [newPatient, setNewPatient] = useState({
    name: '',
    phone: '',
    email: '',
    dateOfBirth: '',
    totalSessions: 0
  });
  const router = useRouter();

  useEffect(() => {
    // Check if user is authenticated and is a nurse
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    // TODO: Decode token to check role
    loadDashboardData();
  }, [router]);

  const loadDashboardData = async () => {
    try {
      // Load all patients without packages to reduce API calls
      const patientsRes = await fetch('/api/users?role=patient');
      if (patientsRes.ok) {
        const patientsData = await patientsRes.json();
        setPatients(patientsData);
      } else {
        console.error('Failed to load patients:', patientsRes.status, patientsRes.statusText);
        // Still continue with other requests
      }

      // Load all sessions
      const sessionsRes = await fetch('/api/sessions');
      if (sessionsRes.ok) {
        const sessionsData = await sessionsRes.json();
        setSessions(sessionsData);
      } else {
        console.error('Failed to load sessions:', sessionsRes.status, sessionsRes.statusText);
        // Set empty sessions if failed
        setSessions([]);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Show user-friendly error message
      alert('⚠️ Some data could not be loaded due to server issues. Please try refreshing the page.');
    } finally {
      setLoading(false);
    }
  };

  // Helper function to normalize phone numbers for better matching
  const normalizePhone = (phoneNum: string) => {
    return phoneNum.replace(/\D/g, '').replace(/^0+/, '');
  };

  // Filter and sort patients based on search term and filters
  useEffect(() => {
    // Don't filter if patients haven't loaded yet
    if (!patients || patients.length === 0) {
      setFilteredPatients([]);
      return;
    }

    let filtered = [...patients]; // Create a proper copy

    // Apply search filter
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      const searchNormalized = normalizePhone(searchTerm);
      
      filtered = filtered.filter(patient => {
        // Search by name
        const nameMatch = patient.name.toLowerCase().includes(searchLower);
        
        // Search by phone (both original and normalized)
        const phoneMatch = patient.phone.toLowerCase().includes(searchLower) ||
                          normalizePhone(patient.phone).includes(searchNormalized);
        
        // Search by email
        const emailMatch = patient.email && patient.email.toLowerCase().includes(searchLower);
        
        return nameMatch || phoneMatch || emailMatch;
      });
    }

    // Apply session status filter
    if (filters.sessionStatus !== 'all') {
      filtered = filtered.filter(patient => {
        const totalSessions = patient.totalSessions || 0;
        const remainingSessions = patient.remainingSessions || 0;
        
        switch (filters.sessionStatus) {
          case 'no-sessions':
            return totalSessions === 0;
          case 'has-sessions':
            return totalSessions > 0;
          case 'low-sessions':
            return remainingSessions > 0 && remainingSessions <= 5;
          default:
            return true;
        }
      });
    }

    // Apply today's sessions filter
    if (filters.todaySessions !== 'all') {
      filtered = filtered.filter(patient => {
        const todaysSessions = getTodaysSessions(patient.id);
        
        switch (filters.todaySessions) {
          case 'has-today':
            return todaysSessions.length > 0;
          case 'no-today':
            return todaysSessions.length === 0;
          default:
            return true;
        }
      });
    }

    // Apply remaining sessions filter
    if (filters.remainingSessions !== 'all') {
      filtered = filtered.filter(patient => {
        const remaining = patient.remainingSessions || 0;
        
        switch (filters.remainingSessions) {
          case 'none':
            return remaining === 0;
          case 'low':
            return remaining > 0 && remaining <= 3;
          case 'medium':
            return remaining > 3 && remaining <= 10;
          case 'high':
            return remaining > 10;
          default:
            return true;
        }
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let compareValue = 0;
      
      switch (filters.sortBy) {
        case 'name':
          compareValue = a.name.localeCompare(b.name);
          break;
        case 'phone':
          compareValue = a.phone.localeCompare(b.phone);
          break;
        case 'email':
          compareValue = (a.email || '').localeCompare(b.email || '');
          break;
        case 'totalSessions':
          compareValue = (a.totalSessions || 0) - (b.totalSessions || 0);
          break;
        case 'remainingSessions':
          compareValue = (a.remainingSessions || 0) - (b.remainingSessions || 0);
          break;
        case 'lastSession':
          const lastSessionA = getLastSessionDate(a.id);
          const lastSessionB = getLastSessionDate(b.id);
          if (!lastSessionA && !lastSessionB) compareValue = 0;
          else if (!lastSessionA) compareValue = 1;
          else if (!lastSessionB) compareValue = -1;
          else compareValue = new Date(lastSessionA).getTime() - new Date(lastSessionB).getTime();
          break;
      }
      
      return filters.sortOrder === 'desc' ? -compareValue : compareValue;
    });

    setFilteredPatients(filtered);
  }, [searchTerm, patients, filters, sessions]);

  // Keyboard shortcuts for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('patient-search');
        if (searchInput) {
          searchInput.focus();
        }
      }
      // Escape to clear search
      if (e.key === 'Escape' && searchTerm) {
        setSearchTerm('');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchTerm]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  const updateFilter = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      sessionStatus: 'all',
      todaySessions: 'all',
      remainingSessions: 'all',
      sortBy: 'name',
      sortOrder: 'asc'
    });
    setSearchTerm('');
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.sessionStatus !== 'all') count++;
    if (filters.todaySessions !== 'all') count++;
    if (filters.remainingSessions !== 'all') count++;
    if (searchTerm.trim()) count++;
    return count;
  };

  const applyPresetFilter = (preset: string) => {
    switch (preset) {
      case 'needs-attention':
        setFilters({
          sessionStatus: 'all',
          todaySessions: 'all',
          remainingSessions: 'low',
          sortBy: 'remainingSessions',
          sortOrder: 'asc'
        });
        break;
      case 'today-scheduled':
        setFilters({
          sessionStatus: 'all',
          todaySessions: 'has-today',
          remainingSessions: 'all',
          sortBy: 'name',
          sortOrder: 'asc'
        });
        break;
      case 'no-sessions':
        setFilters({
          sessionStatus: 'no-sessions',
          todaySessions: 'all',
          remainingSessions: 'none',
          sortBy: 'name',
          sortOrder: 'asc'
        });
        break;
      case 'high-activity':
        setFilters({
          sessionStatus: 'has-sessions',
          todaySessions: 'all',
          remainingSessions: 'high',
          sortBy: 'totalSessions',
          sortOrder: 'desc'
        });
        break;
    }
  };

  // Highlight search term in text
  const highlightSearchTerm = (text: string, searchTerm: string) => {
    if (!searchTerm.trim()) return text;
    
    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <span key={index} className="bg-yellow-200 font-medium">{part}</span>
      ) : (
        part
      )
    );
  };

  const getLastSessionDate = (patientId: string) => {
    const patientSessions = sessions
      .filter(session => session.patientId === patientId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return patientSessions.length > 0 ? patientSessions[0].date : null;
  };

  const getTodaysSessions = (patientId: string) => {
    const today = new Date().toISOString().split('T')[0];
    
    const filteredSessions = sessions.filter(session => {
      const sessionDate = session.date.split('T')[0];
      return session.patientId === patientId && 
             sessionDate === today &&
             session.status === 'scheduled';
    });
    
    return filteredSessions;
  };

  const handleAddSessions = (patient: Patient) => {
    setSelectedPatient(patient);
    setShowAddSessionModal(true);
  };

  const handleDispatchSession = (patient: Patient) => {
    setSelectedPatient(patient);
    setShowDispatchSessionModal(true);
  };

  const handleDeletePatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setShowDeleteModal(true);
  };

  const handleStartSession = async (patient: Patient) => {
    const todaysSessions = getTodaysSessions(patient.id);
    
    if (todaysSessions.length === 0) {
      alert('No sessions scheduled for today for this patient');
      return;
    }

    try {
      const session = todaysSessions[0];
      
      const response = await fetch(`/api/sessions/${session.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'in-progress'
        }),
      });

      if (response.ok) {
        const updatedSession = await response.json();
        
        // Update remaining sessions for the patient
        const updateUserResponse = await fetch('/api/users/update-sessions', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: patient.id,
            totalSessions: patient.totalSessions,
            remainingSessions: Math.max(0, patient.remainingSessions - 1)
          }),
        });

        if (updateUserResponse.ok) {
          const updatedUser = await updateUserResponse.json();
          loadDashboardData(); // Reload data
          alert('Session started successfully! Remaining sessions updated.');
        } else {
          const errorText = await updateUserResponse.text();
          console.error('User update error:', errorText);
          alert('Session started but failed to update remaining sessions');
        }
      } else {
        const errorText = await response.text();
        console.error('Session update error:', errorText);
        alert('Failed to start session: ' + errorText);
      }
    } catch (error) {
      console.error('Error starting session:', error);
      alert('Error starting session: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    router.push('/auth/login');
  };

  const handleAddPatient = async () => {
    if (!newPatient.name || !newPatient.phone) {
      alert('Please fill in required fields (Name and Phone Number)');
      return;
    }

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newPatient.name,
          phone: newPatient.phone,
          email: newPatient.email || '',
          dateOfBirth: newPatient.dateOfBirth || '',
          role: 'patient',
          totalSessions: newPatient.totalSessions || 0,
          remainingSessions: newPatient.totalSessions || 0
        }),
      });

      if (response.ok) {
        setNewPatient({
          name: '',
          phone: '',
          email: '',
          dateOfBirth: '',
          totalSessions: 0
        });
        setShowAddPatientModal(false);
        loadDashboardData(); // Reload patients
        alert('✅ Patient added successfully!');
      } else {
        const errorData = await response.json();
        const errorMessage = errorData.message || 'Unknown error occurred';
        
        // Show user-friendly error messages
        if (errorMessage.includes('phone number already exists')) {
          alert('❌ This phone number is already registered with another patient. Please use a different phone number.');
        } else if (errorMessage.includes('Name and phone number are required')) {
          alert('❌ Please fill in all required fields (Name and Phone Number).');
        } else {
          alert('❌ Error adding patient: ' + errorMessage);
        }
      }
    } catch (error) {
      console.error('Error adding patient:', error);
      alert('Error adding patient');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-4">
                <div className="flex space-x-2">
                  <Button
                    onClick={() => router.push('/')}
                    variant="outline"
                    size="sm"
                  >
                    🏠 Home
                  </Button>
                </div>
                <h1 className="text-3xl font-bold text-gray-900">Nurse Dashboard</h1>
              </div>
              <nav className="flex space-x-6">
                <button
                  onClick={() => router.push('/dashboard/nurse')}
                  className="text-blue-600 hover:text-blue-800 px-3 py-2 rounded-md text-sm font-medium border-b-2 border-blue-600"
                >
                  📋 Patients
                </button>
                <button
                  onClick={() => router.push('/dashboard/packages')}
                  className="text-gray-600 hover:text-gray-800 px-3 py-2 rounded-md text-sm font-medium hover:border-b-2 hover:border-gray-300"
                >
                  📦 Packages
                </button>
              </nav>
            </div>
            <div className="flex gap-4">
              <Button 
                onClick={() => setShowAddPatientModal(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                Add Patient
              </Button>
              <Button onClick={logout} variant="outline">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Patient Management</h2>
          <p className="text-gray-600">Manage patient sessions and track progress</p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              id="patient-search"
              type="text"
              value={searchTerm}
              onChange={handleSearch}
              className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Search by name, phone number, or email... (Ctrl+K to focus)"
            />
            {searchTerm && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <button
                  onClick={clearSearch}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none"
                  title="Clear search (Esc)"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </div>
          {searchTerm && (
            <div className="mt-2 space-y-1">
              <p className="text-sm text-gray-600">
                Found {filteredPatients.length} patient{filteredPatients.length !== 1 ? 's' : ''} 
                {searchTerm && ` matching "${searchTerm}"`}
              </p>
              {/^\d+$/.test(searchTerm.replace(/\D/g, '')) && searchTerm.replace(/\D/g, '').length >= 3 && (
                <p className="text-xs text-blue-600 flex items-center gap-1">
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  💡 Tip: Phone numbers are matched flexibly (with/without leading zeros)
                </p>
              )}
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="mb-6 bg-white rounded-lg shadow p-4">
          {/* Quick Preset Filters */}
          <div className="mb-4 pb-4 border-b border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-gray-700">Quick Filters:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => applyPresetFilter('needs-attention')}
                className="px-3 py-1 bg-red-100 text-red-800 rounded-md text-sm hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                🚨 Needs Attention (Low Sessions)
              </button>
              <button
                onClick={() => applyPresetFilter('today-scheduled')}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-md text-sm hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                📅 Today's Sessions
              </button>
              <button
                onClick={() => applyPresetFilter('no-sessions')}
                className="px-3 py-1 bg-gray-100 text-gray-800 rounded-md text-sm hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                ⚠️ No Sessions
              </button>
              <button
                onClick={() => applyPresetFilter('high-activity')}
                className="px-3 py-1 bg-green-100 text-green-800 rounded-md text-sm hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                ⭐ High Activity
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Custom Filters:</span>
              {getActiveFilterCount() > 0 && (
                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                  {getActiveFilterCount()} active
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Session Status</label>
                <select
                  value={filters.sessionStatus}
                  onChange={(e) => updateFilter('sessionStatus', e.target.value)}
                  className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All</option>
                  <option value="no-sessions">No Sessions</option>
                  <option value="has-sessions">Has Sessions</option>
                  <option value="low-sessions">Low Sessions (≤5)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Today's Sessions</label>
                <select
                  value={filters.todaySessions}
                  onChange={(e) => updateFilter('todaySessions', e.target.value)}
                  className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All</option>
                  <option value="has-today">Has Today</option>
                  <option value="no-today">No Today</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Remaining</label>
                <select
                  value={filters.remainingSessions}
                  onChange={(e) => updateFilter('remainingSessions', e.target.value)}
                  className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All</option>
                  <option value="none">None (0)</option>
                  <option value="low">Low (1-3)</option>
                  <option value="medium">Medium (4-10)</option>
                  <option value="high">High (11+)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Sort By</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => updateFilter('sortBy', e.target.value)}
                  className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="name">Name</option>
                  <option value="phone">Phone</option>
                  <option value="email">Email</option>
                  <option value="totalSessions">Total Sessions</option>
                  <option value="remainingSessions">Remaining</option>
                  <option value="lastSession">Last Session</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Order</label>
                <button
                  onClick={() => updateFilter('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="text-sm border border-gray-300 rounded-md px-3 py-1 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center gap-1"
                >
                  {filters.sortOrder === 'asc' ? (
                    <>
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m0 0l4-4m0 0l4 4m-4-4v12" />
                      </svg>
                      A-Z
                    </>
                  ) : (
                    <>
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                      </svg>
                      Z-A
                    </>
                  )}
                </button>
              </div>

              {getActiveFilterCount() > 0 && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">&nbsp;</label>
                  <button
                    onClick={clearAllFilters}
                    className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md px-3 py-1 flex items-center gap-1"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Clear All
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Patients Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              All Patients 
              {(searchTerm || getActiveFilterCount() > 0) && (
                <span className="text-sm font-normal text-gray-600 ml-2">
                  ({filteredPatients.length} of {patients.length} shown)
                </span>
              )}
            </CardTitle>
            <CardDescription>
              View and manage patient sessions
              {getActiveFilterCount() > 0 && (
                <span className="ml-2 text-blue-600">
                  • {getActiveFilterCount()} filter{getActiveFilterCount() !== 1 ? 's' : ''} active
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-medium">Name</th>
                    <th className="text-left p-4 font-medium">Phone</th>
                    <th className="text-left p-4 font-medium">Email</th>
                    <th className="text-left p-4 font-medium">Packages</th>
                    <th className="text-left p-4 font-medium">Total Sessions</th>
                    <th className="text-left p-4 font-medium">Remaining</th>
                    <th className="text-left p-4 font-medium">Last Session</th>
                    <th className="text-left p-4 font-medium">Today's Sessions</th>
                    <th className="text-left p-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.map((patient) => {
                    const lastSession = getLastSessionDate(patient.id);
                    const todaysSessions = getTodaysSessions(patient.id);
                    
                    return (
                      <tr key={patient.id} className="border-b hover:bg-gray-50">
                        <td className="p-4">{highlightSearchTerm(patient.name, searchTerm)}</td>
                        <td className="p-4">{highlightSearchTerm(patient.phone, searchTerm)}</td>
                        <td className="p-4">{patient.email ? highlightSearchTerm(patient.email, searchTerm) : 'N/A'}</td>
                        <td className="p-4">
                          {patient.packages && patient.packages.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {patient.packages.map((pkg) => (
                                <span
                                  key={pkg.id}
                                  className={`px-2 py-1 rounded text-xs font-medium ${
                                    pkg.status === 'active' 
                                      ? 'bg-blue-100 text-blue-800' 
                                      : 'bg-gray-100 text-gray-800'
                                  }`}
                                  title={`${pkg.packageName} - ${pkg.remainingUnits}/${pkg.totalUnits} sessions remaining`}
                                >
                                  📦 {pkg.packageName.slice(0, 10)}{pkg.packageName.length > 10 ? '...' : ''}
                                </span>
                              ))}
                              {patient.packages.length > 2 && (
                                <span className="text-xs text-gray-500">+{patient.packages.length - 2} more</span>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">No packages</span>
                          )}
                        </td>
                        <td className="p-4">{patient.totalSessions || 0}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded text-sm ${
                            (patient.remainingSessions || 0) > 0 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {patient.remainingSessions || 0}
                          </span>
                        </td>
                        <td className="p-4">
                          {lastSession 
                            ? new Date(lastSession).toLocaleDateString()
                            : 'No sessions'
                          }
                        </td>
                        <td className="p-4">
                          {todaysSessions.length > 0 ? (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                              {todaysSessions.length} scheduled
                            </span>
                          ) : (
                            <span className="text-gray-500 text-sm">None</span>
                          )}
                        </td>
                        <td className="p-4 space-x-2 space-y-2">
                          <div className="flex flex-wrap gap-2">
                            <Button
                              onClick={() => handleAddSessions(patient)}
                              size="sm"
                              variant="outline"
                            >
                              Add Sessions
                            </Button>
                            <Button
                              onClick={() => router.push(`/dashboard/patient/${patient.id}`)}
                              size="sm"
                              variant="outline"
                              className="bg-purple-50 text-purple-700 border-purple-300 hover:bg-purple-100"
                            >
                              📋 View Details
                            </Button>
                            <Button
                              onClick={() => {
                                setSelectedPatient(patient);
                                setShowAssignPackageModal(true);
                              }}
                              size="sm"
                              variant="outline"
                              className="bg-orange-50 text-orange-700 border-orange-300 hover:bg-orange-100"
                            >
                              📦 Assign Package
                            </Button>
                            <Button
                              onClick={() => handleDispatchSession(patient)}
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              Dispatch Session
                            </Button>
                            {todaysSessions.length > 0 && (
                              <Button
                                onClick={() => handleStartSession(patient)}
                                size="sm"
                                className="bg-green-600 hover:bg-green-700"
                              >
                                Start Session
                              </Button>
                            )}
                            <Button
                              onClick={() => handleDeletePatient(patient)}
                              size="sm"
                              variant="outline"
                              className="bg-red-50 text-red-700 border-red-300 hover:bg-red-100"
                            >
                              🗑️ Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              
              {filteredPatients.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  {searchTerm || getActiveFilterCount() > 0 ? (
                    <div>
                      <p className="text-lg font-medium">No patients match your criteria</p>
                      <p className="text-sm mt-1">
                        Try adjusting your search or filters, or{' '}
                        <button
                          onClick={clearAllFilters}
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          clear all filters
                        </button>
                      </p>
                    </div>
                  ) : (
                    'No patients found'
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Session Modal */}
      {showAddSessionModal && selectedPatient && (
        <AddSessionModal
          patient={selectedPatient}
          onClose={() => {
            setShowAddSessionModal(false);
            setSelectedPatient(null);
          }}
          onSuccess={() => {
            loadDashboardData();
            setShowAddSessionModal(false);
            setSelectedPatient(null);
          }}
        />
      )}

      {/* Dispatch Session Modal */}
      {showDispatchSessionModal && selectedPatient && (
        <DispatchSessionModal
          patient={selectedPatient}
          onClose={() => {
            setShowDispatchSessionModal(false);
            setSelectedPatient(null);
          }}
          onSuccess={() => {
            loadDashboardData();
            setShowDispatchSessionModal(false);
            setSelectedPatient(null);
          }}
        />
      )}

      {/* Add Patient Modal */}
      {showAddPatientModal && (
        <AddPatientModal
          onClose={() => setShowAddPatientModal(false)}
          onSuccess={() => {
            setShowAddPatientModal(false);
            loadDashboardData();
          }}
          newPatient={newPatient}
          setNewPatient={setNewPatient}
          handleAddPatient={handleAddPatient}
        />
      )}

      {/* Assign Package Modal */}
      {showAssignPackageModal && selectedPatient && (
        <AssignPackageModal
          isOpen={showAssignPackageModal}
          onClose={() => {
            setShowAssignPackageModal(false);
            setSelectedPatient(null);
          }}
          onSuccess={() => {
            loadDashboardData(); // Reload to show updated package info
          }}
          patient={selectedPatient}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedPatient && (
        <DeleteConfirmationModal
          patient={selectedPatient}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedPatient(null);
          }}
          onSuccess={() => {
            loadDashboardData(); // Reload patient list
          }}
        />
      )}
    </div>
  );
}