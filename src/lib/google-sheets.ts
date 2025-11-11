import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import { User, Appointment, MedicalRecord, Session } from '@/types';
import { fallbackStorage } from './fallback-storage';

// Function to get configuration dynamically
function getGoogleSheetsConfig() {
  const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID || '';
  const GOOGLE_SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '';
  const GOOGLE_PRIVATE_KEY = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n') || '';
  
  const isConfigured = SPREADSHEET_ID && GOOGLE_SERVICE_ACCOUNT_EMAIL && GOOGLE_PRIVATE_KEY;
  
  console.log('Dynamic Google Sheets Configuration Check:');
  console.log('SPREADSHEET_ID:', SPREADSHEET_ID ? `Set (${SPREADSHEET_ID.substring(0, 10)}...)` : 'Not set');
  console.log('SERVICE_ACCOUNT_EMAIL:', GOOGLE_SERVICE_ACCOUNT_EMAIL ? `Set (${GOOGLE_SERVICE_ACCOUNT_EMAIL})` : 'Not set');
  console.log('PRIVATE_KEY:', GOOGLE_PRIVATE_KEY ? 'Set (length: ' + GOOGLE_PRIVATE_KEY.length + ')' : 'Not set');
  console.log('Google Sheets Configured:', isConfigured);
  
  return {
    SPREADSHEET_ID,
    GOOGLE_SERVICE_ACCOUNT_EMAIL,
    GOOGLE_PRIVATE_KEY,
    isConfigured
  };
}

class GoogleSheetsDB {
  private doc: GoogleSpreadsheet | null = null;
  private usesFallback: boolean;
  private config: any;

  constructor() {
    this.config = getGoogleSheetsConfig();
    this.usesFallback = !this.config.isConfigured;
    
    if (this.config.isConfigured) {
      try {
        const serviceAccountAuth = new JWT({
          email: this.config.GOOGLE_SERVICE_ACCOUNT_EMAIL,
          key: this.config.GOOGLE_PRIVATE_KEY,
          scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });
        this.doc = new GoogleSpreadsheet(this.config.SPREADSHEET_ID, serviceAccountAuth);
      } catch (error) {
        console.error('Error creating Google Sheets auth:', error);
        this.usesFallback = true;
      }
    }
  }

  async init() {
    if (this.usesFallback) {
      console.log('Using fallback storage (Google Sheets not configured)');
      return;
    }

    try {
      console.log('Attempting to connect to Google Sheets...');
      if (!this.doc) throw new Error('Google Sheets not configured');
      await this.doc.loadInfo();
      console.log('Successfully connected to Google Sheets:', this.doc.title);

      // Ensure required sheets exist
      const sheetTitles = ['Users', 'Appointments', 'MedicalRecords'];
      for (const title of sheetTitles) {
        if (!this.doc.sheetsByTitle[title]) {
          await this.doc.addSheet({ title });
        }
      }
    } catch (error) {
      console.error('Error initializing Google Sheets:', error);
      throw new Error('Failed to initialize Google Sheets database');
    }
  }

  // Users
  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    if (this.usesFallback) {
      return fallbackStorage.createUser(userData);
    }
    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const usersSheet = this.doc.sheetsByTitle['Users'];
    const user: User = {
      id: this.generateId(),
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await usersSheet.addRow({
      id: user.id,
      email: user.email,
      name: user.name,
      password: user.password,
      role: user.role,
      phone: user.phone || '',
      dateOfBirth: user.dateOfBirth || '',
      address: user.address || '',
      emergencyContact: user.emergencyContact || '',
      medicalHistory: user.medicalHistory?.join(';') || '',
      totalSessions: String(user.totalSessions || 0),
      remainingSessions: String(user.remainingSessions || 0),
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    });

    return user;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    if (this.usesFallback) return fallbackStorage.getUserByEmail(email);

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const usersSheet = this.doc.sheetsByTitle['Users'];
    const rows = await usersSheet.getRows();
    const userRow = rows.find((row: any) => row.get('email') === email);
    if (!userRow) return null;

    return this.rowToUser(userRow);
  }

  async getUserById(id: string): Promise<User | null> {
    if (this.usesFallback) return fallbackStorage.getUserById(id);

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const usersSheet = this.doc.sheetsByTitle['Users'];
    const rows = await usersSheet.getRows();
    const userRow = rows.find((row: any) => row.get('id') === id);
    if (!userRow) return null;

    return this.rowToUser(userRow);
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    if (this.usesFallback) return fallbackStorage.updateUser(id, updates);

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const usersSheet = this.doc.sheetsByTitle['Users'];
    const rows = await usersSheet.getRows();
    const userRow = rows.find((row: any) => row.get('id') === id);
    if (!userRow) return null;

    Object.keys(updates).forEach(key => {
      if (key === 'medicalHistory' && Array.isArray((updates as any)[key])) {
        userRow.set(key, (updates as any)[key].join(';'));
      } else if ((updates as any)[key] !== undefined) {
        userRow.set(key, (updates as any)[key]);
      }
    });

    userRow.set('updatedAt', new Date().toISOString());
    await userRow.save();

    return this.rowToUser(userRow);
  }

  async getAllUsers(): Promise<User[]> {
    if (this.usesFallback) return fallbackStorage.getAllUsers();

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const usersSheet = this.doc.sheetsByTitle['Users'];
    if (!usersSheet) return [];

    const rows = await usersSheet.getRows();
    return rows.map((row: any) => this.rowToUser(row));
  }

  // Appointments
  async createAppointment(appointmentData: Omit<Appointment, 'id'>): Promise<Appointment> {
    if (this.usesFallback) return fallbackStorage.createAppointment(appointmentData);

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const appointmentsSheet = this.doc.sheetsByTitle['Appointments'];
    const appointment: Appointment = { id: this.generateId(), ...appointmentData };

    await appointmentsSheet.addRow({
      id: appointment.id,
      patientId: appointment.patientId,
      patientName: appointment.patientName,
      doctorId: appointment.doctorId,
      doctorName: appointment.doctorName,
      date: appointment.date.toISOString(),
      time: appointment.time,
      status: appointment.status,
      notes: appointment.notes || '',
      type: appointment.type,
    });

    return appointment;
  }

  async getAppointmentsByUserId(userId: string, role: string): Promise<Appointment[]> {
    if (this.usesFallback) return fallbackStorage.getAppointmentsByUserId(userId, role);

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const appointmentsSheet = this.doc.sheetsByTitle['Appointments'];
    const rows = await appointmentsSheet.getRows();
    const appointments = rows
      .filter((row: any) => {
        if (role === 'patient') return row.get('patientId') === userId;
        if (role === 'doctor') return row.get('doctorId') === userId;
        return true;
      })
      .map(this.rowToAppointment);

    return appointments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  // Medical Records
  async createMedicalRecord(recordData: Omit<MedicalRecord, 'id'>): Promise<MedicalRecord> {
    if (this.usesFallback) return fallbackStorage.createMedicalRecord(recordData);

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const recordsSheet = this.doc.sheetsByTitle['MedicalRecords'];
    const record: MedicalRecord = { id: this.generateId(), ...recordData };

    await recordsSheet.addRow({
      id: record.id,
      patientId: record.patientId,
      doctorId: record.doctorId,
      date: record.date.toISOString(),
      diagnosis: record.diagnosis,
      treatment: record.treatment,
      prescription: record.prescription || '',
      notes: record.notes || '',
      attachments: record.attachments?.join(';') || '',
    });

    return record;
  }

  async getMedicalRecordsByPatientId(patientId: string): Promise<MedicalRecord[]> {
    if (this.usesFallback) return fallbackStorage.getMedicalRecordsByPatientId(patientId);

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const recordsSheet = this.doc.sheetsByTitle['MedicalRecords'];
    const rows = await recordsSheet.getRows();
    const records = rows
      .filter((row: any) => row.get('patientId') === patientId)
      .map(this.rowToMedicalRecord);

    return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  // Helpers
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private rowToUser(row: any): User {
    const totalSessions = row.get('totalSessions');
    const remainingSessions = row.get('remainingSessions');
    
    console.log(`Debug - User ${row.get('name')}:`, {
      totalSessions: totalSessions,
      totalSessionsType: typeof totalSessions,
      remainingSessions: remainingSessions,
      remainingSessionsType: typeof remainingSessions,
      parsedTotal: totalSessions ? parseInt(totalSessions) : 0,
      parsedRemaining: remainingSessions ? parseInt(remainingSessions) : 0
    });

    return {
      id: row.get('id'),
      email: row.get('email'),
      name: row.get('name'),
      password: row.get('password'),
      role: row.get('role'),
      phone: row.get('phone'),
      dateOfBirth: row.get('dateOfBirth'),
      address: row.get('address'),
      emergencyContact: row.get('emergencyContact'),
      medicalHistory: row.get('medicalHistory') ? row.get('medicalHistory').split(';') : [],
      totalSessions: totalSessions ? parseInt(String(totalSessions)) : 0,
      remainingSessions: remainingSessions ? parseInt(String(remainingSessions)) : 0,
      createdAt: new Date(row.get('createdAt')),
      updatedAt: new Date(row.get('updatedAt')),
    };
  }

  private rowToAppointment(row: any): Appointment {
    return {
      id: row.get('id'),
      patientId: row.get('patientId'),
      patientName: row.get('patientName'),
      doctorId: row.get('doctorId'),
      doctorName: row.get('doctorName'),
      date: new Date(row.get('date')),
      time: row.get('time'),
      status: row.get('status'),
      notes: row.get('notes'),
      type: row.get('type'),
    };
  }

  private rowToMedicalRecord(row: any): MedicalRecord {
    return {
      id: row.get('id'),
      patientId: row.get('patientId'),
      doctorId: row.get('doctorId'),
      date: new Date(row.get('date')),
      diagnosis: row.get('diagnosis'),
      treatment: row.get('treatment'),
      prescription: row.get('prescription'),
      notes: row.get('notes'),
      attachments: row.get('attachments') ? row.get('attachments').split(';') : [],
    };
  }

  private rowToSession(row: any): Session {
    return {
      id: row.get('id'),
      patientId: row.get('patientId'),
      patientName: row.get('patientName'),
      doctorId: row.get('doctorId'),
      doctorName: row.get('doctorName'),
      nurseId: row.get('nurseId'),
      nurseName: row.get('nurseName'),
      date: new Date(row.get('date')),
      duration: parseInt(row.get('duration')) || 0,
      status: row.get('status'),
      notes: row.get('notes') || '',
      sessionType: row.get('sessionType'),
      createdAt: new Date(row.get('createdAt')),
      updatedAt: new Date(row.get('updatedAt')),
    };
  }

  // Session Management Methods
  async createSession(sessionData: Omit<Session, 'id' | 'createdAt' | 'updatedAt'>): Promise<Session> {
    if (this.usesFallback) {
      // For now, sessions will only work with Google Sheets
      throw new Error('Sessions require Google Sheets configuration');
    }

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const sessionsSheet = this.doc.sheetsByTitle['Sessions'];
    if (!sessionsSheet) throw new Error('Sessions sheet not found');

    const session: Session = {
      id: this.generateId(),
      ...sessionData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await sessionsSheet.addRow({
      id: session.id,
      patientId: session.patientId,
      patientName: session.patientName,
      doctorId: session.doctorId,
      doctorName: session.doctorName,
      nurseId: session.nurseId,
      nurseName: session.nurseName,
      date: session.date.toISOString(),
      duration: session.duration,
      status: session.status,
      notes: session.notes || '',
      sessionType: session.sessionType,
      createdAt: session.createdAt.toISOString(),
      updatedAt: session.updatedAt.toISOString(),
    });

    return session;
  }

  async getSessionsByPatient(patientId: string): Promise<Session[]> {
    if (this.usesFallback) {
      return [];
    }

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const sessionsSheet = this.doc.sheetsByTitle['Sessions'];
    if (!sessionsSheet) return [];

    const rows = await sessionsSheet.getRows();
    return rows
      .filter(row => row.get('patientId') === patientId)
      .map(row => this.rowToSession(row))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getAllSessions(): Promise<Session[]> {
    if (this.usesFallback) {
      return [];
    }

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const sessionsSheet = this.doc.sheetsByTitle['Sessions'];
    if (!sessionsSheet) {
      return [];
    }

    const rows = await sessionsSheet.getRows();
    const sessions = rows.map(row => this.rowToSession(row));
    
    return sessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async updateSession(sessionId: string, updates: Partial<Omit<Session, 'id' | 'createdAt'>>): Promise<Session | null> {
    if (this.usesFallback) {
      throw new Error('Sessions require Google Sheets configuration');
    }

    console.log('Updating session:', sessionId, 'with:', updates);

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const sessionsSheet = this.doc.sheetsByTitle['Sessions'];
    if (!sessionsSheet) {
      throw new Error('Sessions sheet not found');
    }

    const rows = await sessionsSheet.getRows();
    const sessionRow = rows.find(row => row.get('id') === sessionId);

    if (!sessionRow) {
      console.log('Session not found with ID:', sessionId);
      return null;
    }

    // Update fields
    Object.keys(updates).forEach(key => {
      const updateKey = key as keyof typeof updates;
      if (key === 'date' && updates[updateKey]) {
        sessionRow.set(key, (updates[updateKey] as Date).toISOString());
      } else if (updates[updateKey] !== undefined) {
        sessionRow.set(key, updates[updateKey]);
      }
    });

    sessionRow.set('updatedAt', new Date().toISOString());
    await sessionRow.save();
    
    console.log('Session updated successfully:', sessionId);
    return this.rowToSession(sessionRow);
  }

  async updateUserSessions(userId: string, totalSessions: number, remainingSessions: number): Promise<User | null> {
    if (this.usesFallback) {
      throw new Error('User session updates require Google Sheets configuration');
    }

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const usersSheet = this.doc.sheetsByTitle['Users'];
    if (!usersSheet) throw new Error('Users sheet not found');

    const rows = await usersSheet.getRows();
    const userRow = rows.find(row => row.get('id') === userId);

    if (!userRow) return null;

    console.log(`Debug - Updating user ${userId} sessions:`, {
      oldTotal: userRow.get('totalSessions'),
      oldRemaining: userRow.get('remainingSessions'),
      newTotal: totalSessions,
      newRemaining: remainingSessions
    });

    userRow.set('totalSessions', String(totalSessions));
    userRow.set('remainingSessions', String(remainingSessions));
    userRow.set('updatedAt', new Date().toISOString());
    await userRow.save();

    return this.rowToUser(userRow);
  }
}

export const db = new GoogleSheetsDB();
