'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Patient {
  id: string;
  name: string;
  email: string;
  phone?: string;
  totalSessions: number;
  remainingSessions: number;
  lastSessionDate?: string;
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
                Email Address *
              </label>
              <input
                type="email"
                value={newPatient.email}
                onChange={(e) => setNewPatient({
                  ...newPatient,
                  email: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gradient-to-r from-white to-green-50 focus:ring-2 focus:ring-green-400 focus:border-transparent transition-colors"
                placeholder="Enter email address"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={newPatient.phone}
                onChange={(e) => setNewPatient({
                  ...newPatient,
                  phone: e.target.value
                })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gradient-to-r from-white to-green-50 focus:ring-2 focus:ring-green-400 focus:border-transparent transition-colors"
                placeholder="Enter phone number"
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

export default function NurseDashboard() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [showDispatchSessionModal, setShowDispatchSessionModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [newPatient, setNewPatient] = useState({
    name: '',
    email: '',
    phone: '',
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
      // Load all patients
      const patientsRes = await fetch('/api/users?role=patient');
      if (patientsRes.ok) {
        const patientsData = await patientsRes.json();
        setPatients(patientsData);
      }

      // Load all sessions
      const sessionsRes = await fetch('/api/sessions');
      if (sessionsRes.ok) {
        const sessionsData = await sessionsRes.json();
        setSessions(sessionsData);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLastSessionDate = (patientId: string) => {
    const patientSessions = sessions
      .filter(session => session.patientId === patientId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return patientSessions.length > 0 ? patientSessions[0].date : null;
  };

  const getTodaysSessions = (patientId: string) => {
    const today = new Date().toISOString().split('T')[0];
    console.log('Debug - Looking for today\'s sessions. Today:', today);
    console.log('Debug - All sessions:', sessions);
    
    const filteredSessions = sessions.filter(session => {
      const sessionDate = session.date.split('T')[0];
      const matches = session.patientId === patientId && 
                     sessionDate === today &&
                     session.status === 'scheduled';
      
      console.log(`Debug - Session ${session.id}:`, {
        sessionDate,
        patientId: session.patientId,
        targetPatientId: patientId,
        status: session.status,
        matches
      });
      
      return matches;
    });
    
    console.log('Debug - Today\'s sessions found:', filteredSessions);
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

  const handleStartSession = async (patient: Patient) => {
    const todaysSessions = getTodaysSessions(patient.id);
    
    if (todaysSessions.length === 0) {
      alert('No sessions scheduled for today for this patient');
      return;
    }

    try {
      const session = todaysSessions[0];
      console.log('Starting session:', session.id);
      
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
        console.log('Session started successfully:', updatedSession.id);
        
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
    if (!newPatient.name || !newPatient.email) {
      alert('Please fill in required fields (Name and Email)');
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
          email: newPatient.email,
          phone: newPatient.phone || '',
          dateOfBirth: newPatient.dateOfBirth || '',
          role: 'patient',
          totalSessions: newPatient.totalSessions || 0,
          remainingSessions: newPatient.totalSessions || 0
        }),
      });

      if (response.ok) {
        setNewPatient({
          name: '',
          email: '',
          phone: '',
          dateOfBirth: '',
          totalSessions: 0
        });
        setShowAddPatientModal(false);
        loadDashboardData(); // Reload patients
        alert('Patient added successfully!');
      } else {
        const errorData = await response.text();
        alert('Error adding patient: ' + errorData);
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
            <h1 className="text-3xl font-bold text-gray-900">Nurse Dashboard</h1>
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

        {/* Patients Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Patients</CardTitle>
            <CardDescription>
              View and manage patient sessions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-medium">Name</th>
                    <th className="text-left p-4 font-medium">Email</th>
                    <th className="text-left p-4 font-medium">Phone</th>
                    <th className="text-left p-4 font-medium">Total Sessions</th>
                    <th className="text-left p-4 font-medium">Remaining</th>
                    <th className="text-left p-4 font-medium">Last Session</th>
                    <th className="text-left p-4 font-medium">Today's Sessions</th>
                    <th className="text-left p-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((patient) => {
                    const lastSession = getLastSessionDate(patient.id);
                    const todaysSessions = getTodaysSessions(patient.id);
                    
                    return (
                      <tr key={patient.id} className="border-b hover:bg-gray-50">
                        <td className="p-4">{patient.name}</td>
                        <td className="p-4">{patient.email}</td>
                        <td className="p-4">{patient.phone || 'N/A'}</td>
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
                          <Button
                            onClick={() => handleAddSessions(patient)}
                            size="sm"
                            variant="outline"
                          >
                            Add Sessions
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
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              
              {patients.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No patients found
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
    </div>
  );
}