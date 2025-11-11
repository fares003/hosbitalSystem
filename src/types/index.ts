export interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  role: 'patient' | 'doctor' | 'nurse' | 'admin';
  phone?: string;
  dateOfBirth?: string;
  address?: string;
  emergencyContact?: string;
  medicalHistory?: string[];
  totalSessions?: number; // Total sessions assigned to patient
  remainingSessions?: number; // Sessions remaining for patient
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  nurseId: string;
  nurseName: string;
  date: Date;
  duration: number; // Duration in minutes
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled' | 'missed';
  notes?: string;
  sessionType: 'therapy' | 'consultation' | 'treatment' | 'follow-up' | 'assessment';
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'patient' | 'doctor' | 'nurse';
  phone?: string;
  dateOfBirth?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: Date;
  time: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  notes?: string;
  type: 'consultation' | 'follow-up' | 'emergency' | 'surgery';
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  doctorId: string;
  date: Date;
  diagnosis: string;
  treatment: string;
  prescription?: string;
  notes?: string;
  attachments?: string[];
}

export interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  totalAppointments: number;
  todayAppointments: number;
}