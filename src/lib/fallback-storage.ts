// Simple in-memory storage fallback for development
// This will be used if Google Sheets is not configured

interface InMemoryUser {
  id: string;
  email: string;
  name: string;
  role: string;
  phone?: string;
  dateOfBirth?: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

// In-memory storage (will reset on server restart)
let users: InMemoryUser[] = [];
let appointments: any[] = [];
let medicalRecords: any[] = [];

export class FallbackStorage {
  // User methods
  async createUser(userData: any): Promise<any> {
    const user = {
      id: this.generateId(),
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    users.push(user);
    
    // Remove password from return value
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async getUserByEmail(email: string): Promise<any> {
    return users.find(user => user.email === email) || null;
  }

  async getUserByPhone(phone: string): Promise<any> {
    return users.find(user => user.phone === phone) || null;
  }

  async getUserById(id: string): Promise<any> {
    const user = users.find(user => user.id === id);
    if (!user) return null;
    
    // Remove password from return value
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateUser(id: string, updates: any): Promise<any> {
    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex === -1) return null;

    users[userIndex] = { ...users[userIndex], ...updates, updatedAt: new Date() };
    
    // Remove password from return value
    const { password, ...userWithoutPassword } = users[userIndex];
    return userWithoutPassword;
  }

  async deleteUser(id: string): Promise<boolean> {
    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex === -1) return false;

    users.splice(userIndex, 1);
    return true;
  }

  // Appointment methods
  async createAppointment(appointmentData: any): Promise<any> {
    const appointment = {
      id: this.generateId(),
      ...appointmentData,
    };
    
    appointments.push(appointment);
    return appointment;
  }

  async getAppointmentsByUserId(userId: string, role: string): Promise<any[]> {
    return appointments.filter(appointment => {
      if (role === 'patient') {
        return appointment.patientId === userId;
      } else if (role === 'doctor') {
        return appointment.doctorId === userId;
      }
      return true; // Admin can see all
    });
  }

  // Medical Records methods
  async createMedicalRecord(recordData: any): Promise<any> {
    const record = {
      id: this.generateId(),
      ...recordData,
    };
    
    medicalRecords.push(record);
    return record;
  }

  async getMedicalRecordsByPatientId(patientId: string): Promise<any[]> {
    return medicalRecords.filter(record => record.patientId === patientId);
  }

  // Helper method
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Get all users (for admin)
  async getAllUsers(): Promise<any[]> {
    return users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }

  // Verify user password
  async verifyUserPassword(email: string, password: string): Promise<any> {
    const user = users.find(user => user.email === email);
    if (!user) return null;
    
    // In a real app, you'd compare hashed passwords
    // For demo purposes, we'll do a simple comparison
    if (user.password === password) {
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    
    return null;
  }
}

export const fallbackStorage = new FallbackStorage();