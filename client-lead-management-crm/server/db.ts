import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

export type LeadStatus = 'New' | 'Contacted' | 'Interested' | 'Follow-up' | 'Converted' | 'Closed';

export interface Note {
  id: string;
  content: string;
  createdBy: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  leadSource: string;
  status: LeadStatus;
  notes: Note[];
  followUpDate: string | null;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  executedBy: string;
}

export interface Admin {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
}

export interface DatabaseSchema {
  admins: Admin[];
  leads: Lead[];
  activityLogs: ActivityLog[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'crm_db.json');

// Helper to generate IDs
export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

// In-Memory Database State
let dbState: DatabaseSchema = {
  admins: [],
  leads: [],
  activityLogs: [],
};

// Seed default admin if it doesn't exist
function seedDefaultAdmin() {
  const defaultEmail = 'admin@crm.com';
  const defaultPassword = 'admin123';
  const defaultName = 'System Admin';

  const adminExists = dbState.admins.some(a => a.email.toLowerCase() === defaultEmail.toLowerCase());
  if (!adminExists) {
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(defaultPassword, salt);
    
    dbState.admins.push({
      id: generateId(),
      email: defaultEmail,
      passwordHash,
      name: defaultName
    });

    logActivity(
      'System Seed',
      `Default admin account seeded for ${defaultEmail}`,
      'System'
    );
    saveDb();
  }
}

// Load database from file safely
export function loadDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      dbState = JSON.parse(raw);
      
      // Make sure structure exists
      if (!dbState.admins) dbState.admins = [];
      if (!dbState.leads) dbState.leads = [];
      if (!dbState.activityLogs) dbState.activityLogs = [];
    } else {
      dbState = {
        admins: [],
        leads: [],
        activityLogs: [],
      };
      saveDb();
    }

    seedDefaultAdmin();
    return dbState;
  } catch (err) {
    console.error('Error loading CRM database:', err);
    // Return empty but populated schema
    dbState = { admins: [], leads: [], activityLogs: [] };
    seedDefaultAdmin();
    return dbState;
  }
}

// Save database atomically to avoid corruption
export function saveDb(): void {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    const tempFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(dbState, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error('Failed to save database atomically:', err);
  }
}

// Activity Log Helper
export function logActivity(action: string, details: string, executedBy: string): void {
  const log: ActivityLog = {
    id: generateId(),
    action,
    details,
    timestamp: new Date().toISOString(),
    executedBy
  };
  dbState.activityLogs.unshift(log); // newest active item first
  // Cap active logs to 500 records to keep DB slick
  if (dbState.activityLogs.length > 500) {
    dbState.activityLogs = dbState.activityLogs.slice(0, 500);
  }
  saveDb();
}

// Get raw DB state
export function getDb(): DatabaseSchema {
  return dbState;
}
