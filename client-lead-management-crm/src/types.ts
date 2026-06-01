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

export interface CRMAnalytics {
  summary: {
    totalLeads: number;
    newLeads: number;
    contactedLeads: number;
    convertedLeads: number;
    followUpLeads: number;
  };
  statusChartData: { name: string; value: number }[];
  sourceChartData: { name: string; value: number }[];
  recentActivities: ActivityLog[];
}
