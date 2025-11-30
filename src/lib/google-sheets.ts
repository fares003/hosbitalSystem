import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import { User, Appointment, MedicalRecord, Session, Package, PatientPackage } from '@/types';
import { fallbackStorage } from './fallback-storage';

// Function to get configuration dynamically
function getGoogleSheetsConfig() {
  const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID || '';
  const GOOGLE_SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '';
  const GOOGLE_PRIVATE_KEY = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n') || '';
  
  const isConfigured = SPREADSHEET_ID && GOOGLE_SERVICE_ACCOUNT_EMAIL && GOOGLE_PRIVATE_KEY;
  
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
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private cacheTimeout: number = 30 * 1000; // 30 seconds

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
        this.usesFallback = true;
      }
    }
  }

  private getCached(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    return null;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private clearCache(pattern?: string): void {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  async init() {
    if (this.usesFallback) {
      return;
    }

    try {
      if (!this.doc) throw new Error('Google Sheets not configured');
      await this.doc.loadInfo();

      // Ensure required sheets exist
      const sheetTitles = ['Users', 'Appointments', 'MedicalRecords'];
      for (const title of sheetTitles) {
        if (!this.doc.sheetsByTitle[title]) {
          await this.doc.addSheet({ title });
        }
      }
    } catch (error: any) {
      // Log the actual error for debugging
      console.error('Google Sheets initialization error:', error);
      
      // If rate limit hit, enable fallback temporarily
      if (error.status === 429 || error.message?.includes('429')) {
        console.warn('Rate limit hit, falling back to local storage temporarily');
        this.usesFallback = true;
        return;
      }
      
      throw new Error(`Failed to initialize Google Sheets database: ${error.message}`);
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
      phone: user.phone,
      name: user.name,
      password: user.password,
      role: user.role,
      email: user.email || '',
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

  async getUserByPhone(phone: string): Promise<User | null> {
    if (this.usesFallback) return fallbackStorage.getUserByPhone(phone);

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    // Normalize phone number by removing leading zeros and non-digits
    const normalizePhone = (phoneNum: string) => {
      return phoneNum.replace(/\D/g, '').replace(/^0+/, '');
    };
    
    const normalizedSearchPhone = normalizePhone(phone);
    
    const usersSheet = this.doc.sheetsByTitle['Users'];
    const rows = await usersSheet.getRows();
    
    const userRow = rows.find((row: any) => {
      const existingPhone = row.get('phone');
      const normalizedDbPhone = normalizePhone(existingPhone);
      const match = normalizedDbPhone === normalizedSearchPhone;
      return match;
    });
    
    if (!userRow) {
      return null;
    }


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

  async deleteUser(id: string): Promise<boolean> {
    if (this.usesFallback) return fallbackStorage.deleteUser(id);

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const usersSheet = this.doc.sheetsByTitle['Users'];
    const rows = await usersSheet.getRows();
    const userRow = rows.find((row: any) => row.get('id') === id);
    
    if (!userRow) {

      return false;
    }

    await userRow.delete();

    return true;
  }

  async getAllUsers(): Promise<User[]> {
    if (this.usesFallback) return fallbackStorage.getAllUsers();

    // Check cache first
    const cached = this.getCached('all-users');
    if (cached) return cached;

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const usersSheet = this.doc.sheetsByTitle['Users'];
    if (!usersSheet) return [];

    try {
      const rows = await usersSheet.getRows();
      const users = rows.map((row: any) => this.rowToUser(row));
      
      // Cache the result
      this.setCache('all-users', users);
      return users;
    } catch (error: any) {
      // If we hit rate limits, try to return cached data even if expired
      if (error.status === 429) {
        const expiredCache = this.cache.get('all-users');
        if (expiredCache) {
          return expiredCache.data;
        }
      }
      throw error;
    }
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

    return {
      id: row.get('id'),
      phone: row.get('phone'),
      name: row.get('name'),
      password: row.get('password'),
      role: row.get('role'),
      email: row.get('email'),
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

    // Check cache first
    const cached = this.getCached('all-sessions');
    if (cached) return cached;

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const sessionsSheet = this.doc.sheetsByTitle['Sessions'];
    if (!sessionsSheet) {
      return [];
    }

    try {
      const rows = await sessionsSheet.getRows();
      const sessions = rows.map(row => this.rowToSession(row));
      const sortedSessions = sessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      // Cache the result
      this.setCache('all-sessions', sortedSessions);
      return sortedSessions;
    } catch (error: any) {
      // If we hit rate limits, try to return cached data even if expired
      if (error.status === 429) {
        const expiredCache = this.cache.get('all-sessions');
        if (expiredCache) {
          return expiredCache.data;
        }
      }
      throw error;
    }
  }

  async updateSession(sessionId: string, updates: Partial<Omit<Session, 'id' | 'createdAt'>>): Promise<Session | null> {
    if (this.usesFallback) {
      throw new Error('Sessions require Google Sheets configuration');
    }



    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    const sessionsSheet = this.doc.sheetsByTitle['Sessions'];
    if (!sessionsSheet) {
      throw new Error('Sessions sheet not found');
    }

    const rows = await sessionsSheet.getRows();
    const sessionRow = rows.find(row => row.get('id') === sessionId);

    if (!sessionRow) {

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

    userRow.set('totalSessions', String(totalSessions));
    userRow.set('remainingSessions', String(remainingSessions));
    userRow.set('updatedAt', new Date().toISOString());
    await userRow.save();

    return this.rowToUser(userRow);
  }

  // Package Management Methods
  async getPackages(): Promise<Package[]> {
    if (this.usesFallback) return []; // Fallback doesn't support packages yet

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    // Create Packages sheet if it doesn't exist
    let packagesSheet = this.doc.sheetsByTitle['Packages'];
    if (!packagesSheet) {
      packagesSheet = await this.doc.addSheet({
        title: 'Packages',
        headerValues: [
          'id', 'name', 'price', 'discount', 'doctorId', 'doctorName',
          'createdBy', 'createdByName', 'status', 'totalUnits', 'description',
          'validityDays', 'createdAt', 'updatedAt'
        ]
      });
    }

    const rows = await packagesSheet.getRows();
    return rows.map((row: any) => this.rowToPackage(row));
  }

  async createPackage(packageData: Omit<Package, 'id'>): Promise<Package> {
    if (this.usesFallback) throw new Error('Package creation not supported in fallback mode');

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    let packagesSheet = this.doc.sheetsByTitle['Packages'];
    if (!packagesSheet) {
      packagesSheet = await this.doc.addSheet({
        title: 'Packages',
        headerValues: [
          'id', 'name', 'price', 'discount', 'doctorId', 'doctorName',
          'createdBy', 'createdByName', 'status', 'totalUnits', 'description',
          'validityDays', 'createdAt', 'updatedAt'
        ]
      });
    }

    const id = `pkg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newRow = await packagesSheet.addRow({
      id,
      name: packageData.name,
      price: String(packageData.price),
      discount: String(packageData.discount || 0),
      doctorId: packageData.doctorId,
      doctorName: packageData.doctorName,
      createdBy: packageData.createdBy,
      createdByName: packageData.createdByName,
      status: packageData.status,
      totalUnits: String(packageData.totalUnits),
      description: packageData.description || '',
      validityDays: String(packageData.validityDays || ''),
      createdAt: packageData.createdAt.toISOString(),
      updatedAt: packageData.updatedAt.toISOString(),
    });

    return this.rowToPackage(newRow);
  }

  async getPatientPackages(patientId: string): Promise<PatientPackage[]> {
    if (this.usesFallback) return [];

    // Check cache first
    const cacheKey = `patient-packages-${patientId}`;
    const cached = this.getCached(cacheKey);
    if (cached) return cached;

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    let patientPackagesSheet = this.doc.sheetsByTitle['PatientPackages'];
    if (!patientPackagesSheet) {
      patientPackagesSheet = await this.doc.addSheet({
        title: 'PatientPackages',
        headerValues: [
          'id', 'packageId', 'packageName', 'patientId', 'patientName',
          'totalUnits', 'consumedUnits', 'remainingUnits', 'totalPrice',
          'paidAmount', 'unpaidAmount', 'discount', 'startDate', 'endDate',
          'status', 'assignedBy', 'assignedByName', 'doctorId', 'doctorName',
          'createdAt', 'updatedAt'
        ]
      });
    }

    try {
      const rows = await patientPackagesSheet.getRows();
      const patientPackages = rows
        .filter((row: any) => row.get('patientId') === patientId)
        .map((row: any) => this.rowToPatientPackage(row));

      // Cache the result
      this.setCache(cacheKey, patientPackages);
      return patientPackages;
    } catch (error: any) {
      // If we hit rate limits, try to return cached data even if expired
      if (error.status === 429) {
        const expiredCache = this.cache.get(cacheKey);
        if (expiredCache) {
          return expiredCache.data;
        }
      }
      throw error;
    }
  }

  async createPatientPackage(packageData: Omit<PatientPackage, 'id'>): Promise<PatientPackage> {
    if (this.usesFallback) throw new Error('Patient package creation not supported in fallback mode');

    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');

    let patientPackagesSheet = this.doc.sheetsByTitle['PatientPackages'];
    if (!patientPackagesSheet) {
      patientPackagesSheet = await this.doc.addSheet({
        title: 'PatientPackages',
        headerValues: [
          'id', 'packageId', 'packageName', 'patientId', 'patientName',
          'totalUnits', 'consumedUnits', 'remainingUnits', 'totalPrice',
          'paidAmount', 'unpaidAmount', 'discount', 'startDate', 'endDate',
          'status', 'assignedBy', 'assignedByName', 'doctorId', 'doctorName',
          'createdAt', 'updatedAt'
        ]
      });
    }

    const id = `pp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newRow = await patientPackagesSheet.addRow({
      id,
      packageId: packageData.packageId,
      packageName: packageData.packageName,
      patientId: packageData.patientId,
      patientName: packageData.patientName,
      totalUnits: String(packageData.totalUnits),
      consumedUnits: String(packageData.consumedUnits),
      remainingUnits: String(packageData.remainingUnits),
      totalPrice: String(packageData.totalPrice),
      paidAmount: String(packageData.paidAmount),
      unpaidAmount: String(packageData.unpaidAmount),
      discount: String(packageData.discount),
      startDate: packageData.startDate.toISOString(),
      endDate: packageData.endDate?.toISOString() || '',
      status: packageData.status,
      assignedBy: packageData.assignedBy,
      assignedByName: packageData.assignedByName,
      doctorId: packageData.doctorId,
      doctorName: packageData.doctorName,
      createdAt: packageData.createdAt.toISOString(),
      updatedAt: packageData.updatedAt.toISOString(),
    });

    return this.rowToPatientPackage(newRow);
  }

  async updatePackage(id: string, packageData: Package): Promise<Package | null> {
    if (this.usesFallback) throw new Error('Package updates not supported in fallback mode');
    
    await this.init();
    if (!this.doc) throw new Error('Google Sheets not configured');
    
    const sheet = this.doc.sheetsByTitle['Packages'];
    if (!sheet) {
      throw new Error('Packages sheet not found');
    }

    const rows = await sheet.getRows();
    const packageRow = rows.find(row => row.get('id') === id);
    
    if (!packageRow) {
      return null;
    }

    // Update the row with new data
    packageRow.assign({
      name: packageData.name,
      price: String(packageData.price),
      discount: String(packageData.discount),
      doctorId: packageData.doctorId,
      doctorName: packageData.doctorName,
      totalUnits: String(packageData.totalUnits),
      description: packageData.description || '',
      validityDays: packageData.validityDays ? String(packageData.validityDays) : '',
      status: packageData.status,
      updatedAt: packageData.updatedAt.toISOString(),
    });

    await packageRow.save();
    return this.rowToPackage(packageRow);
  }

  private rowToPackage(row: any): Package {
    return {
      id: row.get('id') || '',
      name: row.get('name') || '',
      price: parseFloat(row.get('price') || '0'),
      discount: parseFloat(row.get('discount') || '0'),
      doctorId: row.get('doctorId') || '',
      doctorName: row.get('doctorName') || '',
      createdBy: row.get('createdBy') || '',
      createdByName: row.get('createdByName') || '',
      status: row.get('status') || 'active',
      totalUnits: parseInt(row.get('totalUnits') || '0'),
      description: row.get('description') || '',
      validityDays: row.get('validityDays') ? parseInt(row.get('validityDays')) : undefined,
      createdAt: new Date(row.get('createdAt') || Date.now()),
      updatedAt: new Date(row.get('updatedAt') || Date.now()),
    };
  }

  private rowToPatientPackage(row: any): PatientPackage {
    return {
      id: row.get('id') || '',
      packageId: row.get('packageId') || '',
      packageName: row.get('packageName') || '',
      patientId: row.get('patientId') || '',
      patientName: row.get('patientName') || '',
      totalUnits: parseInt(row.get('totalUnits') || '0'),
      consumedUnits: parseInt(row.get('consumedUnits') || '0'),
      remainingUnits: parseInt(row.get('remainingUnits') || '0'),
      totalPrice: parseFloat(row.get('totalPrice') || '0'),
      paidAmount: parseFloat(row.get('paidAmount') || '0'),
      unpaidAmount: parseFloat(row.get('unpaidAmount') || '0'),
      discount: parseFloat(row.get('discount') || '0'),
      startDate: new Date(row.get('startDate') || Date.now()),
      endDate: row.get('endDate') ? new Date(row.get('endDate')) : undefined,
      status: row.get('status') || 'active',
      assignedBy: row.get('assignedBy') || '',
      assignedByName: row.get('assignedByName') || '',
      doctorId: row.get('doctorId') || '',
      doctorName: row.get('doctorName') || '',
      createdAt: new Date(row.get('createdAt') || Date.now()),
      updatedAt: new Date(row.get('updatedAt') || Date.now()),
    };
  }
}

export const db = new GoogleSheetsDB();

// Singleton pattern for GoogleSheetsService
export class GoogleSheetsService {
  private static instance: GoogleSheetsDB;

  static getInstance(): GoogleSheetsDB {
    if (!GoogleSheetsService.instance) {
      GoogleSheetsService.instance = new GoogleSheetsDB();
    }
    return GoogleSheetsService.instance;
  }
}
