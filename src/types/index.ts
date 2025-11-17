export interface User {
  id: string;
  phone: string; // Primary unique identifier
  email?: string; // Optional, no longer unique
  name: string;
  password: string;
  role: 'patient' | 'doctor' | 'nurse' | 'admin';
  dateOfBirth?: string;
  address?: string;
  emergencyContact?: string;
  medicalHistory?: string[];
  totalSessions?: number; // Total sessions assigned to patient
  remainingSessions?: number; // Sessions remaining for patient
  createdAt: Date;
  updatedAt: Date;
}

// Alias for Patient - extends User interface for patients
export interface Patient extends User {
  role: 'patient';
  packages?: Array<{
    id: string;
    packageName: string;
    remainingUnits: number;
    totalUnits: number;
    status: string;
  }>;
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
  phone: string;
  password: string;
}

export interface SignupData {
  name: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: 'patient' | 'doctor' | 'nurse';
  email?: string; // Optional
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

export interface Package {
  id: string;
  name: string;
  price: number;
  discount?: number; // Discount amount or percentage
  doctorId: string;
  doctorName: string;
  createdBy: string; // User ID who created the package
  createdByName: string; // Name of user who created the package
  status: 'active' | 'inactive' | 'archived';
  totalUnits: number; // Total number of sessions in this package
  description?: string;
  validityDays?: number; // How long the package is valid (in days)
  createdAt: Date;
  updatedAt: Date;
}

export interface PatientPackage {
  id: string;
  packageId: string;
  packageName: string;
  patientId: string;
  patientName: string;
  totalUnits: number; // Total sessions in package
  consumedUnits: number; // Sessions used
  remainingUnits: number; // Sessions remaining
  totalPrice: number;
  paidAmount: number;
  unpaidAmount: number;
  discount: number;
  startDate: Date;
  endDate?: Date; // When package expires or was completed
  status: 'active' | 'completed' | 'expired' | 'suspended';
  assignedBy: string; // User ID who assigned the package
  assignedByName: string;
  doctorId: string;
  doctorName: string;
  createdAt: Date;
  updatedAt: Date;
}