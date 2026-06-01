import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { 
  loadDb, 
  getDb, 
  saveDb, 
  logActivity, 
  generateId, 
  Lead, 
  LeadStatus, 
  Note, 
  Admin 
} from './server/db.js';

// Load or seed the Database
loadDb();

// Express app setup
const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'crm-development-super-secret-key-123456';

// Middleware for JSON body parser
app.use(express.json());

// Support parsing spam challenges
const activeChallenges: Record<string, number> = {};

// JWT Authentication Middleware
export interface AuthenticatedRequest extends Request {
  admin?: {
    id: string;
    email: string;
    name: string;
  };
}

function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; name: string };
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired session token' });
  }
}

// ==========================================
// 1. PUBLIC ENDPOINTS (Contact Form / Spam / Seed)
// ==========================================

// Get a clean visual spam Math challenge
app.get('/api/public/spam-challenge', (req: Request, res: Response) => {
  const num1 = Math.floor(Math.random() * 9) + 2;
  const num2 = Math.floor(Math.random() * 8) + 1;
  const answer = num1 + num2;
  const challengeId = generateId();
  
  activeChallenges[challengeId] = answer;
  
  // Clean challenge parameters
  res.json({
    challengeId,
    question: `What is ${num1} + ${num2}?`
  });
});

// Create Lead from Contact Form (Public Endpoint with Spam Guard)
app.post('/api/public/leads', (req: Request, res: Response) => {
  const { name, email, phone, companyName, leadSource, message, challengeId, challengeAnswer } = req.body;

  // Validation
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and Email are required fields' });
  }

  // Anti-Spam Check
  if (!challengeId || challengeAnswer === undefined) {
    return res.status(400).json({ error: 'Spam validation challenge missing' });
  }

  const expectedAnswer = activeChallenges[challengeId];
  if (expectedAnswer === undefined || Number(challengeAnswer) !== expectedAnswer) {
    return res.status(400).json({ error: 'Incorrect verification answer. Please try again.' });
  }

  // Clean challenge on successful validation
  delete activeChallenges[challengeId];

  const db = getDb();

  // Create starting note if the lead submitted a contact form message
  const startingNotes: Note[] = [];
  if (message && message.trim()) {
    startingNotes.push({
      id: generateId(),
      content: message.trim(),
      createdBy: 'Contact Form',
      createdAt: new Date().toISOString()
    });
  }

  const newLead: Lead = {
    id: generateId(),
    name: name.trim(),
    email: email.trim(),
    phone: (phone || '').trim(),
    companyName: (companyName || '').trim(),
    leadSource: (leadSource || 'Website Contact Form').trim(),
    status: 'New',
    notes: startingNotes,
    followUpDate: null,
    createdAt: new Date().toISOString()
  };

  db.leads.unshift(newLead);
  logActivity(
    'Lead Generated',
    `New contact form lead submitted by ${newLead.name} (${newLead.companyName || 'No Company'})`,
    'System'
  );

  saveDb();

  res.status(201).json({ success: true, lead: newLead });
});

// Seed sample test data endpoint for immediate UX satisfaction
app.post('/api/public/seed-test-data', (req: Request, res: Response) => {
  const db = getDb();
  
  // Clean start leads with beautiful testing pipeline
  const testLeads: Lead[] = [
    {
      id: 'test-1',
      name: 'Sarah Jenkins',
      email: 'sjenkins@apexsolutions.com',
      phone: '415-555-0192',
      companyName: 'Apex Solutions',
      leadSource: 'Website Contact Form',
      status: 'New',
      notes: [
        {
          id: 'n1',
          content: 'Interested in getting a proposal for CRM integration services. Subscribed via web contact form.',
          createdBy: 'Contact Form',
          createdAt: new Date(Date.now() - 4 * 3600000).toISOString()
        }
      ],
      followUpDate: null,
      createdAt: new Date(Date.now() - 4 * 3600000).toISOString()
    },
    {
      id: 'test-2',
      name: 'David Chen',
      email: 'david@vertexlabs.io',
      phone: '650-555-8831',
      companyName: 'Vertex BioLabs',
      leadSource: 'Referral',
      status: 'Contacted',
      notes: [
        {
          id: 'n2',
          content: 'Left voicemail. Will follow up regarding cloud licensing.',
          createdBy: 'System Admin',
          createdAt: new Date(Date.now() - 24 * 3600000).toISOString()
        }
      ],
      followUpDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
      createdAt: new Date(Date.now() - 48 * 3600000).toISOString()
    },
    {
      id: 'test-3',
      name: 'Elena Rostova',
      email: 'erostova@globemedia.net',
      phone: '212-555-0143',
      companyName: 'Globe Media Group',
      leadSource: 'Marketing Campaign',
      status: 'Interested',
      notes: [
        {
          id: 'n3',
          content: 'Had an initial intro call. Highly interested in standard service package. Requested customized budget.',
          createdBy: 'System Admin',
          createdAt: new Date(Date.now() - 12 * 3600000).toISOString()
        }
      ],
      followUpDate: new Date(Date.now() + 1 * 86400000).toISOString().split('T')[0],
      createdAt: new Date(Date.now() - 72 * 3600000).toISOString()
    },
    {
      id: 'test-4',
      name: 'Michael Peterson',
      email: 'mpeterson@hypergrowth.com',
      phone: '312-555-0982',
      companyName: 'HyperGrowth Corp',
      leadSource: 'Direct Outreach',
      status: 'Follow-up',
      notes: [
        {
          id: 'n4',
          content: 'Requested follow-up email after their mid-month board audit.',
          createdBy: 'System Admin',
          createdAt: new Date(Date.now() - 5 * 86400000).toISOString()
        }
      ],
      followUpDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
      createdAt: new Date(Date.now() - 6 * 86400000).toISOString()
    },
    {
      id: 'test-5',
      name: 'Amanda Martinez',
      email: 'amartinez@nexustech.co',
      phone: '512-555-7311',
      companyName: 'Nexus Tech',
      leadSource: 'Website Contact Form',
      status: 'Converted',
      notes: [
        {
          id: 'n5',
          content: 'Contract signed! Enterprise tier setup initiated.',
          createdBy: 'System Admin',
          createdAt: new Date(Date.now() - 2 * 3600000).toISOString()
        }
      ],
      followUpDate: null,
      createdAt: new Date(Date.now() - 10 * 86400000).toISOString()
    },
    {
      id: 'test-6',
      name: 'Jason Vance',
      email: 'jason.vance@vancemetal.com',
      phone: '800-555-4012',
      companyName: 'Vance Metal Works',
      leadSource: 'Other',
      status: 'Closed',
      notes: [
        {
          id: 'n6',
          content: 'Lead is cold. Incorrect domain. Marking as closed for now.',
          createdBy: 'System Admin',
          createdAt: new Date(Date.now() - 15 * 86400000).toISOString()
        }
      ],
      followUpDate: null,
      createdAt: new Date(Date.now() - 20 * 86400000).toISOString()
    }
  ];

  // Overlay test leads directly
  db.leads = [...testLeads, ...db.leads.filter(l => !l.id.startsWith('test-'))];
  
  logActivity('System Seed', 'Seeded 6 sample business leads into CRM database pipeline.', 'System Admin');
  saveDb();

  res.json({ success: true, count: testLeads.length });
});

// ==========================================
// 2. ADMIN AUTHENTICATION APIs
// ==========================================

// Admin Login
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const db = getDb();
  const admin = db.admins.find(a => a.email.toLowerCase() === email.trim().toLowerCase());

  if (!admin) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const isPasswordValid = bcrypt.compareSync(password, admin.passwordHash);
  if (!isPasswordValid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Create JWT Token
  const token = jwt.sign(
    { id: admin.id, email: admin.email, name: admin.name },
    JWT_SECRET,
    { expiresIn: '12h' }
  );

  logActivity('Admin Authenticated', `${admin.name} successfully logged into CRM dashboard.`, admin.name);

  res.json({
    token,
    admin: {
      id: admin.id,
      email: admin.email,
      name: admin.name
    }
  });
});

// Fetch Authorized Profile info
app.get('/api/auth/me', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  res.json({ admin: req.admin });
});

// ==========================================
// 3. SECURE LEAD CRUD ENDPOINTS
// ==========================================

// Get all leads (with search, filters, sorting)
app.get('/api/leads', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  let filteredLeads = [...db.leads];

  const search = (req.query.search as string || '').toLowerCase().trim();
  const status = req.query.status as string || '';
  const source = req.query.source as string || '';
  const sort = req.query.sort as string || 'date_desc';

  // Apply Search (Name, Email, Company, Phone)
  if (search) {
    filteredLeads = filteredLeads.filter(lead => 
      lead.name.toLowerCase().includes(search) ||
      lead.email.toLowerCase().includes(search) ||
      lead.companyName.toLowerCase().includes(search) ||
      lead.phone.toLowerCase().includes(search)
    );
  }

  // Apply status selector
  if (status) {
    filteredLeads = filteredLeads.filter(lead => lead.status === status);
  }

  // Apply source selector
  if (source) {
    filteredLeads = filteredLeads.filter(lead => lead.leadSource === source);
  }

  // Apply sorting
  if (sort === 'date_asc') {
    filteredLeads.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  } else if (sort === 'date_desc') {
    filteredLeads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else if (sort === 'name_asc') {
    filteredLeads.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === 'name_desc') {
    filteredLeads.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sort === 'followup_asc') {
    filteredLeads.sort((a, b) => {
      if (!a.followUpDate) return 1;
      if (!b.followUpDate) return -1;
      return new Date(a.followUpDate).getTime() - new Date(b.followUpDate).getTime();
    });
  }

  res.json(filteredLeads);
});

// Export Leads to CSV
app.get('/api/leads/export', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const leads = db.leads;

  // Formulate CSV header rows
  let csvContent = 'ID,Name,Email,Phone,Company,Source,Status,Created At,Follow-Up Date,Latest Note\n';

  leads.forEach(lead => {
    const latestNote = lead.notes.length > 0 
      ? lead.notes[0].content.replace(/"/g, '""').replace(/\n/g, ' ') 
      : '';
    
    const row = [
      lead.id,
      `"${lead.name.replace(/"/g, '""')}"`,
      `"${lead.email.replace(/"/g, '""')}"`,
      `"${(lead.phone || '').replace(/"/g, '""')}"`,
      `"${(lead.companyName || '').replace(/"/g, '""')}"`,
      `"${lead.leadSource.replace(/"/g, '""')}"`,
      lead.status,
      lead.createdAt,
      lead.followUpDate || 'None',
      `"${latestNote}"`
    ].join(',');

    csvContent += row + '\n';
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=leads_export.csv');
  res.status(200).send(csvContent);
});

// Get lead details
app.get('/api/leads/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const lead = db.leads.find(l => l.id === req.params.id);

  if (!lead) {
    return res.status(404).json({ error: 'Lead not found' });
  }

  res.json(lead);
});

// Create lead manually (Admin)
app.post('/api/leads', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { name, email, phone, companyName, leadSource, status, followUpDate, notes } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and Email are required fields' });
  }

  const db = getDb();
  const firstNote = notes && notes.trim() ? [{
    id: generateId(),
    content: notes.trim(),
    createdBy: req.admin?.name || 'Admin',
    createdAt: new Date().toISOString()
  }] : [];

  const newLead: Lead = {
    id: generateId(),
    name: name.trim(),
    email: email.trim(),
    phone: (phone || '').trim(),
    companyName: (companyName || '').trim(),
    leadSource: leadSource || 'Direct Outreach',
    status: (status as LeadStatus) || 'New',
    notes: firstNote,
    followUpDate: followUpDate || null,
    createdAt: new Date().toISOString()
  };

  db.leads.unshift(newLead);
  logActivity(
    'Lead Generated',
    `Lead manually entered by admin: ${newLead.name} (${newLead.companyName || 'No Company'})`,
    req.admin?.name || 'Admin'
  );

  saveDb();
  res.status(201).json(newLead);
});

// Update standard CRM lead properties
app.put('/api/leads/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { name, email, phone, companyName, leadSource, status, followUpDate } = req.body;
  const db = getDb();
  const leadIndex = db.leads.findIndex(l => l.id === req.params.id);

  if (leadIndex === -1) {
    return res.status(404).json({ error: 'Lead not found' });
  }

  const existingLead = db.leads[leadIndex];
  const oldStatus = existingLead.status;
  const newStatus = status as LeadStatus;

  // Track field differences
  const changesLogs: string[] = [];
  if (name && name !== existingLead.name) changesLogs.push(`Name to '${name}'`);
  if (email && email !== existingLead.email) changesLogs.push(`Email to '${email}'`);
  if (newStatus && newStatus !== existingLead.status) changesLogs.push(`Status to '${newStatus}'`);
  if (followUpDate !== undefined && followUpDate !== existingLead.followUpDate) {
    changesLogs.push(`Follow-up date to ${followUpDate || 'Cleared'}`);
  }

  // Mutate lead fields safely
  const updatedLead: Lead = {
    ...existingLead,
    name: name !== undefined ? name.trim() : existingLead.name,
    email: email !== undefined ? email.trim() : existingLead.email,
    phone: phone !== undefined ? phone.trim() : existingLead.phone,
    companyName: companyName !== undefined ? companyName.trim() : existingLead.companyName,
    leadSource: leadSource !== undefined ? leadSource : existingLead.leadSource,
    status: newStatus !== undefined ? newStatus : existingLead.status,
    followUpDate: followUpDate !== undefined ? (followUpDate || null) : existingLead.followUpDate,
  };

  db.leads[leadIndex] = updatedLead;

  // Construct readable activity entries
  if (changesLogs.length > 0) {
    logActivity(
      'Lead Updated',
      `Lead ${updatedLead.name} properties updated: ${changesLogs.join(', ')}`,
      req.admin?.name || 'Admin'
    );
  }

  saveDb();
  res.json(updatedLead);
});

// Delete lead from database
app.delete('/api/leads/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const lead = db.leads.find(l => l.id === req.params.id);

  if (!lead) {
    return res.status(404).json({ error: 'Lead not found or already deleted' });
  }

  db.leads = db.leads.filter(l => l.id !== req.params.id);
  
  logActivity(
    'Lead Deleted',
    `Lead ${lead.name} (${lead.companyName || 'No Company'}) was permanently deleted.`,
    req.admin?.name || 'Admin'
  );

  saveDb();
  res.json({ success: true, message: 'Lead deleted successfully' });
});

// ==========================================
// 4. NOTES & REMINDERS APIs
// ==========================================

// Add note to a specified lead
app.post('/api/leads/:id/notes', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { content } = req.body;
  
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Note content cannot be empty' });
  }

  const db = getDb();
  const lead = db.leads.find(l => l.id === req.params.id);

  if (!lead) {
    return res.status(404).json({ error: 'Lead not found' });
  }

  const newNote: Note = {
    id: generateId(),
    content: content.trim(),
    createdBy: req.admin?.name || 'Admin',
    createdAt: new Date().toISOString()
  };

  lead.notes.unshift(newNote);

  logActivity(
    'Note Added',
    `Added follow-up log to lead ${lead.name}: "${newNote.content.slice(0, 45)}${newNote.content.length > 45 ? '...' : ''}"`,
    req.admin?.name || 'Admin'
  );

  saveDb();
  res.status(201).json(newNote);
});

// Delete a note from a specified lead
app.delete('/api/leads/:id/notes/:noteId', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const lead = db.leads.find(l => l.id === req.params.id);

  if (!lead) {
    return res.status(404).json({ error: 'Lead not found' });
  }

  const noteIndex = lead.notes.findIndex(n => n.id === req.params.noteId);
  if (noteIndex === -1) {
    return res.status(404).json({ error: 'Note not found' });
  }

  const deletedNote = lead.notes[noteIndex];
  lead.notes.splice(noteIndex, 1);

  logActivity(
    'Note Deleted',
    `Deleted note from lead ${lead.name}`,
    req.admin?.name || 'Admin'
  );

  saveDb();
  res.json({ success: true, message: 'Note deleted successfully' });
});

// ==========================================
// 5. DASHBOARD ANALYTICS ENDPOINTS
// ==========================================

app.get('/api/analytics', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const db = getDb();
  const leads = db.leads;
  const logs = db.activityLogs;

  // Counts based on different parameters
  const totalLeads = leads.length;
  const newLeads = leads.filter(l => l.status === 'New').length;
  const contactedLeads = leads.filter(l => l.status === 'Contacted').length;
  const convertedLeads = leads.filter(l => l.status === 'Converted').length;

  // Follow-up pending calculation
  // Find leads whose status is 'Follow-up' or has a follow-up date loaded
  const followUpLeads = leads.filter(l => {
    if (l.status === 'Follow-up') return true;
    if (l.followUpDate) {
      // If there is a follow-up date and lead is not closed or converted
      return l.status !== 'Converted' && l.status !== 'Closed';
    }
    return false;
  }).length;

  // Pipeline conversion analysis counts
  const statusStats: Record<LeadStatus, number> = {
    'New': 0,
    'Contacted': 0,
    'Interested': 0,
    'Follow-up': 0,
    'Converted': 0,
    'Closed': 0
  };
  
  // Lead Source counts
  const sourceStats: Record<string, number> = {};

  leads.forEach(l => {
    // Increment status
    if (statusStats[l.status] !== undefined) {
      statusStats[l.status]++;
    }
    // Increment source
    const source = l.leadSource || 'Other';
    sourceStats[source] = (sourceStats[source] || 0) + 1;
  });

  // Convert objects into structured arrays for charts
  const statusChartData = Object.entries(statusStats).map(([key, value]) => ({
    name: key,
    value
  }));

  const sourceChartData = Object.entries(sourceStats).map(([key, value]) => ({
    name: key,
    value
  }));

  // Build standard 10-day activity tracking pipeline
  const recentActivities = logs.slice(0, 15);

  res.json({
    summary: {
      totalLeads,
      newLeads,
      contactedLeads,
      convertedLeads,
      followUpLeads
    },
    statusChartData,
    sourceChartData,
    recentActivities
  });
});


// ==========================================
// 6. VITE AND STATIC ASSET INTEGRATION ROUTER
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    
    // Serve with Vite middleware for dev runtime
    app.use(vite.middlewares);
  } else {
    // Production static build assets
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[CRM Server] Listening on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('[CRM Server] Failed to initiate:', err);
});
