import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, History, LogIn, LogOut, FileText, Settings, 
  Sparkles, RefreshCw, Layers, ClipboardList, ShieldCheck, Database, 
  HelpCircle, ChevronRight, User, Mail, PlusCircle, AlertCircle, PhoneCall
} from 'lucide-react';

import { Lead, LeadStatus, CRMAnalytics } from './types.js';
import ContactForm from './components/ContactForm.js';
import AdminLogin from './components/AdminLogin.js';
import DashboardStats from './components/DashboardStats.js';
import LeadTable from './components/LeadTable.js';
import LeadModal from './components/LeadModal.js';
import LeadCharts from './components/LeadCharts.js';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('crm_admin_token'));
  const [admin, setAdmin] = useState<{ id: string; email: string; name: string } | null>(
    JSON.parse(localStorage.getItem('crm_admin_profile') || 'null')
  );

  // Active tab state: defaults to customer-facing contact form for zero-config testing
  const [currentTab, setCurrentTab] = useState<'clientForm' | 'dashboard' | 'pipeline' | 'logs'>('clientForm');

  // Leads and Analytics state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [analytics, setAnalytics] = useState<CRMAnalytics | null>(null);
  const [activeStatusFilter, setActiveStatusFilter] = useState<string>(''); // For filtering lead table

  // Active highlighted single lead for detail audit modal
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isLoadingLeads, setIsLoadingLeads] = useState(false);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Auto-verify session and preload on authorization
  useEffect(() => {
    if (token) {
      verifyMe();
      loadCrmBackend();
    }
  }, [token]);

  // Authenticate current session token via profile endpoint
  const verifyMe = async () => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        handleLogout();
      }
    } catch {
      // Offline fallback, keep session active
    }
  };

  // Preload all Leads and active Dashboards Analytics
  const loadCrmBackend = async () => {
    if (!token) return;
    
    setIsLoadingLeads(true);
    setIsLoadingAnalytics(true);
    setActionError('');

    try {
      // 1. Fetch leads index
      const leadsRes = await fetch('/api/leads', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (leadsRes.ok) {
        const leadsData = await leadsRes.json();
        setLeads(leadsData);
      } else {
        if (leadsRes.status === 401 || leadsRes.status === 403) handleLogout();
      }

      // 2. Fetch Analytics telemetry
      const analyticsRes = await fetch('/api/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setAnalytics(analyticsData);
      }
    } catch {
      setActionError('Network synchronization latency. Please reload database manually.');
    } finally {
      setIsLoadingLeads(false);
      setIsLoadingAnalytics(false);
    }
  };

  // Login successful handler
  const handleLoginSuccess = (newToken: string, newAdmin: { id: string; email: string; name: string }) => {
    localStorage.setItem('crm_admin_token', newToken);
    localStorage.setItem('crm_admin_profile', JSON.stringify(newAdmin));
    setToken(newToken);
    setAdmin(newAdmin);
    setActionSuccess(`Permission check passed. Welcome back, ${newAdmin.name}!`);
    setTimeout(() => setActionSuccess(''), 3000);
    setCurrentTab('dashboard');
  };

  // Logout clean routine
  const handleLogout = () => {
    localStorage.removeItem('crm_admin_token');
    localStorage.removeItem('crm_admin_profile');
    setToken(null);
    setAdmin(null);
    setLeads([]);
    setAnalytics(null);
    setCurrentTab('clientForm');
  };

  // Inline Status update handler for table rows
  const handleStatusChange = async (id: string, newStatus: LeadStatus) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        // Optimistically mutate local representation & reload dashboard stats
        setLeads(leads.map(l => l.id === id ? { ...l, status: newStatus } : l));
        
        // Trigger analytics reload
        const analyticsRes = await fetch('/api/analytics', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json();
          setAnalytics(analyticsData);
        }
      } else {
        const data = await res.json();
        setActionError(data.error || 'Failed to update lead status');
        setTimeout(() => setActionError(''), 4000);
      }
    } catch {
      setActionError('Error synchronizing status to server.');
    }
  };

  // Delete lead record trigger
  const handleDeleteLead = async (id: string) => {
    if (!token) return;
    if (!window.confirm('Are you sure you want to permanently delete this lead record and all history logs?')) return;

    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setActionSuccess('Lead file deleted successfully.');
        setTimeout(() => setActionSuccess(''), 3000);
        
        // Re-align local state instantly
        setLeads(leads.filter(l => l.id !== id));
        loadCrmBackend();
      } else {
        const data = await res.json();
        setActionError(data.error || 'Removal failed.');
      }
    } catch {
      setActionError('Server failed to record removal.');
    }
  };

  // Add Manual Lead handler
  const handleAddManualLead = async (leadData: { 
    name: string; 
    email: string; 
    phone: string; 
    companyName: string; 
    leadSource: string; 
    status: LeadStatus; 
    followUpDate: string; 
    notes: string 
  }) => {
    if (!token) return false;
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(leadData)
      });

      if (res.ok) {
        setActionSuccess('Lead record manually generated.');
        setTimeout(() => setActionSuccess(''), 3000);
        loadCrmBackend();
        return true;
      } else {
        const err = await res.json();
        setActionError(err.error || 'Failed to enter record.');
        return false;
      }
    } catch {
      setActionError('Connection issue entering manual lead profile.');
      return false;
    }
  };

  // Export full index to CSV format
  const handleExportCSV = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/leads/export', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      alert('Unable to extract CSV database.');
    }
  };

  // Auto-seed pipeline demo databases
  const handleSeedTestData = async () => {
    setIsSeeding(true);
    setActionError('');
    try {
      const res = await fetch('/api/public/seed-test-data', {
        method: 'POST'
      });
      if (res.ok) {
        setActionSuccess('CRM Pipeline loaded with 6 customizable enterprise leads!');
        setTimeout(() => setActionSuccess(''), 4500);
        if (token) {
          loadCrmBackend();
        }
      } else {
        setActionError('Failed to synchronize test seeds.');
      }
    } catch {
      setActionError('Connection parameters timed out seeding CRM.');
    } finally {
      setIsSeeding(false);
    }
  };

  // Detail Modal inspection opener
  const handleSelectLeadToInspect = (lead: Lead) => {
    setSelectedLead(lead);
    setIsModalOpen(true);
  };

  // Sync details on edit close or update callbacks
  const handleModalLeadUpdated = () => {
    loadCrmBackend();
    // Keep reference fresh in modal
    if (selectedLead) {
      const fresh = leads.find(l => l.id === selectedLead.id);
      if (fresh) setSelectedLead(fresh);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 mesh-bg flex flex-col font-sans text-slate-100">
      
      {/* Visual Workspace Bar (Static Top Navigation) */}
      <header className="glass-panel text-white py-3.5 px-6 shrink-0 shadow-lg relative z-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white font-bold flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-wider uppercase leading-none text-indigo-400">
                FutureCRM Studio
              </h1>
              <p className="text-[10px] text-slate-400 mt-1 font-mono tracking-tight">Active Container Dev Port: 3000</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick indicators */}
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-slate-350 font-medium">CRM Cloud Sync Engine Online</span>
            </div>

            {token && admin ? (
              <div className="bg-indigo-500/10 border border-indigo-500/25 py-1 px-3 rounded-lg flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-300">{admin.name}</span>
                <span className="text-[9px] bg-indigo-400/20 text-indigo-200 font-extrabold px-1.5 py-0.5 rounded uppercase tracking-widest">Admin</span>
              </div>
            ) : (
              <div className="bg-white/5 py-1 px-2.5 rounded-lg text-[10px] font-mono text-slate-400 border border-white/10">
                CLIENT ENVIRONMENT ACCESS ONLY
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Grid Workspace Shell */}
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col md:flex-row p-4 md:p-6 gap-6 overflow-hidden">
        
        {/* Left Side Navigation Sidebar */}
        <nav className="w-full md:w-64 flex flex-col gap-5 shrink-0 glass-panel rounded-2xl p-4 shadow-xl select-none">
          <div>
            <h2 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-2.5">
              Client Utilities
            </h2>
            <div className="mt-2 space-y-1">
              <button
                id="sidebar-client-form-btn"
                onClick={() => setCurrentTab('clientForm')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer ${
                  currentTab === 'clientForm' 
                    ? 'bg-white/10 text-teal-300 font-black border-l-4 border-teal-500 shadow-inner' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white border-l-4 border-transparent'
                }`}
              >
                <PlusCircle className="h-4 w-4" /> Open Capture Form
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between px-2.5">
              <h2 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
                Staff CRM Suite
              </h2>
              {/* Highlight if lock state Active */}
              {!token && (
                <span className="text-[9px] bg-indigo-950/50 text-indigo-300 border border-indigo-850 px-1.5 py-0.5 rounded font-extrabold uppercase">Locked</span>
              )}
            </div>

            <div className="mt-2 space-y-1">
              {token ? (
                <>
                  <button
                    id="sidebar-dashboard-btn"
                    onClick={() => setCurrentTab('dashboard')}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer ${
                      currentTab === 'dashboard' 
                        ? 'bg-white/10 text-indigo-300 font-black border-l-4 border-indigo-500 shadow-inner' 
                        : 'text-slate-400 hover:bg-white/5 hover:text-white border-l-4 border-transparent'
                    }`}
                  >
                    <LayoutDashboard className="h-4 w-4" /> System Analytics
                  </button>

                  <button
                    id="sidebar-pipeline-btn"
                    onClick={() => setCurrentTab('pipeline')}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer ${
                      currentTab === 'pipeline' 
                        ? 'bg-white/10 text-indigo-300 font-black border-l-4 border-indigo-500 shadow-inner' 
                        : 'text-slate-400 hover:bg-white/5 hover:text-white border-l-4 border-transparent'
                    }`}
                  >
                    <Layers className="h-4 w-4" /> Lead Pipelines
                  </button>

                  <button
                    id="sidebar-logs-btn"
                    onClick={() => {
                      setCurrentTab('logs');
                      loadCrmBackend();
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer ${
                      currentTab === 'logs' 
                        ? 'bg-white/10 text-indigo-300 font-black border-l-4 border-indigo-500 shadow-inner' 
                        : 'text-slate-400 hover:bg-white/5 hover:text-white border-l-4 border-transparent'
                    }`}
                  >
                    <History className="h-4 w-4" /> Audit Activity Logs
                  </button>
                </>
              ) : (
                <button
                  id="sidebar-login-trigger-btn"
                  onClick={() => setCurrentTab('logs')} // will display login component
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg border border-indigo-500/10 transition cursor-pointer"
                >
                  <LogIn className="h-4 w-4" /> Log In as Administrator
                </button>
              )}
            </div>
          </div>

          {/* Quick utility block */}
          <div className="glass-card rounded-xl p-3.5 space-y-2 mt-auto">
            <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wide">Developer Sandbox</span>
            <button
              id="sidebar-seed-btn"
              type="button"
              disabled={isSeeding}
              onClick={handleSeedTestData}
              className="w-full inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 duration-200 disabled:opacity-50 text-white text-[10.5px] font-semibold py-2 px-3 rounded-lg cursor-pointer shadow-lg shadow-indigo-600/20"
            >
              <Sparkles className="h-3.5 w-3.5 text-teal-300 animate-pulse" />
              {isSeeding ? 'Seeding CRM...' : 'Seed Pipeline Data'}
            </button>
            <p className="text-[9.5px] text-slate-400 text-center leading-normal">
              Quickly seed database sandbox with mock business files to test live charts and search features.
            </p>
          </div>

          {/* Log Out Button at base of block */}
          {token && (
            <div className="border-t border-white/10 pt-3">
              <button
                id="sidebar-logout-btn"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold text-rose-400 hover:bg-rose-950/20 rounded-lg transition duration-150 cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Logout CRM Session
              </button>
            </div>
          )}
        </nav>

        {/* Workspace Display Body */}
        <main className="flex-1 min-w-0 space-y-6">
          
          {/* Action result Feedback alerts */}
          {actionError && (
            <div id="workspace-action-error-alert" className="bg-rose-950/40 text-rose-200 px-4 py-3 rounded-xl border border-rose-900/40 text-xs font-semibold flex items-center gap-2.5 shadow-lg backdrop-blur-md">
              <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />
              {actionError}
            </div>
          )}
          {actionSuccess && (
            <div id="workspace-action-success-alert" className="bg-emerald-950/40 text-emerald-200 px-4 py-3 rounded-xl border border-emerald-900/40 text-xs font-semibold flex items-center gap-2.5 shadow-lg backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              {actionSuccess}
            </div>
          )}

          {/* TAB 1: Public Contact Form */}
          {currentTab === 'clientForm' && (
            <div className="space-y-6">
              <div className="glass-panel rounded-2xl p-6 shadow-xl relative overflow-hidden">
                {/* Decorative background flare */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="max-w-xl mx-auto space-y-2 text-center mb-6 relative z-10">
                  <span className="text-[10px] bg-teal-950/50 text-teal-300 border border-teal-800/40 px-3 py-1 rounded-full font-extrabold uppercase tracking-wider inline-block">
                    Customer Experience Pipeline
                  </span>
                  <h3 className="text-lg font-extrabold text-white tracking-tight">Public Customer Contact Form</h3>
                  <p className="text-xs text-slate-350 leading-relaxed">
                    This form represents what your leads see on your sales landing website. Submitting any mock data here will immediately inject a new <strong className="text-teal-300">New</strong> lead record directly into our Express local backend database logs, populating your staff pipeline in real time.
                  </p>
                </div>
                <ContactForm onSubmitted={() => {
                  setActionSuccess('Captured live lead record! Access the CRM pipeline to view.');
                  setTimeout(() => setActionSuccess(''), 4500);
                  if (token) loadCrmBackend();
                }} />
              </div>
            </div>
          )}

          {/* STAFF CRM CONTENT (Needs authorization gate else renders login) */}
          {currentTab !== 'clientForm' && !token && (
            <div className="glass-panel rounded-2xl p-8 shadow-xl space-y-4">
              <div className="text-center max-w-sm mx-auto space-y-2">
                <div className="h-12 w-12 rounded-full bg-indigo-950/40 flex items-center justify-center mx-auto text-indigo-300 border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-bold text-white">Sign-In Required</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Accessing Staff CRM Suite, pipeline metrics, charts, and activity logs requires authentication.
                </p>
              </div>
              <AdminLogin onSuccess={handleLoginSuccess} />
            </div>
          )}

          {/* TAB 2: STAFF Dashboard Analytics (Gate protects) */}
          {currentTab === 'dashboard' && token && (
            <div className="space-y-6">
              {/* KPIs Widgets */}
              {analytics ? (
                <div className="space-y-6">
                  {/* Stats Cards */}
                  <DashboardStats 
                    analytics={analytics} 
                    activeStatusFilter={activeStatusFilter}
                    onSelectStatusFilter={(status) => {
                      setActiveStatusFilter(status);
                      setCurrentTab('pipeline');
                    }}
                  />
                  
                  {/* Advanced Analytics Charts */}
                  <LeadCharts 
                    statusData={analytics.statusChartData} 
                    sourceData={analytics.sourceChartData} 
                  />

                  {/* Dashboard Highlights */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Pipeline Quick Activity tracker */}
                    <div className="glass-card rounded-2xl p-5 shadow-xl space-y-4">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recent Activity Logs</h4>
                        <button 
                          onClick={() => setCurrentTab('logs')}
                          className="text-[10px] text-indigo-400 hover:text-indigo-300 transition font-bold flex items-center gap-0.5 cursor-pointer"
                        >
                          View Logs Trail <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>
                      
                      <div className="divide-y divide-white/5 max-h-[220px] overflow-y-auto pr-1">
                        {analytics.recentActivities.length === 0 ? (
                          <div className="text-center py-6 text-xs text-slate-500">Zero active telemetry events cataloged.</div>
                        ) : (
                          analytics.recentActivities.slice(0, 5).map((log) => (
                            <div key={log.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2 text-xs">
                              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 shrink-0 mt-1.5 shadow-lg shadow-indigo-400"></span>
                              <div className="space-y-0.5 leading-normal">
                                <span className="font-bold text-slate-100">{log.action}</span>
                                <p className="text-[10.5px] text-slate-300">{log.details}</p>
                                <span className="text-[9.5px] text-slate-500 font-mono italic block">
                                  {log.executedBy} • {new Date(log.timestamp).toLocaleTimeString()}
                                </span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Quick Manual Actions & Helper Info */}
                    <div className="bg-indigo-950/40 backdrop-blur-md rounded-2xl p-5 text-white flex flex-col justify-between border border-indigo-500/20 shadow-lg shadow-indigo-950/20 relative overflow-hidden">
                      {/* Accent radial glow */}
                      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                      <div className="space-y-3 relative z-10">
                        <span className="text-[9px] bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 font-extrabold px-2 py-0.5 rounded uppercase tracking-widest inline-block">
                          CRM Operational Manual
                        </span>
                        <h4 className="text-sm font-bold tracking-tight">Active Pipeline Management Strategy</h4>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Follow-up pending leads calculates accounts matching <strong className="text-indigo-300">Follow-up</strong> statuses or those configured with upcoming calendar follow-up reminders. Adjust lead settings within the Leads Table view or double-click to track individual notes history.
                        </p>
                      </div>

                      <div className="pt-4 flex gap-3 relative z-10">
                        <button
                          id="dash-manual-entry-btn"
                          onClick={() => setCurrentTab('pipeline')}
                          className="flex-1 inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-3 rounded-lg transition duration-150 cursor-pointer shadow-lg shadow-indigo-600/25"
                        >
                          Enter Manual Lead
                        </button>
                        <button
                          id="dash-refresh-btn"
                          onClick={loadCrmBackend}
                          className="inline-flex items-center justify-center border border-white/10 hover:border-white/20 hover:bg-white/5 text-slate-300 text-xs py-2 px-3 rounded-lg transition duration-150 cursor-pointer"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${isLoadingAnalytics ? 'animate-spin' : ''}`} />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-24 gap-3 glass-panel rounded-2xl">
                  <RefreshCw className="h-7 w-7 text-indigo-400 animate-spin" />
                  <p className="text-xs text-slate-400">Retrieving CRM analytical charts...</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: STAFF Customer Pipeline Table (Gate protects) */}
          {currentTab === 'pipeline' && token && (
            <div className="space-y-6">
              <LeadTable 
                leads={leads}
                onSelectLead={handleSelectLeadToInspect}
                onStatusChange={handleStatusChange}
                onDeleteLead={handleDeleteLead}
                onRefresh={loadCrmBackend}
                onAddManualLead={handleAddManualLead}
                onExportCSV={handleExportCSV}
                onSeedTestData={handleSeedTestData}
                isLoading={isLoadingLeads}
                activeStatusFilter={activeStatusFilter}
                setActiveStatusFilter={setActiveStatusFilter}
              />
            </div>
          )}

          {/* TAB 4: STAFF Security / Audit logs (Gate protects) */}
          {currentTab === 'logs' && token && (
            <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <History className="h-4.5 w-4.5 text-indigo-400" /> Operational Audit Logs Trail
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Telemetry log of CRM mutations, logins, statuses updates, and lead activities.</p>
                </div>
                <button
                  id="logs-cache-clear-btn"
                  onClick={loadCrmBackend}
                  className="inline-flex items-center gap-1 border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 transition duration-150 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh Trails
                </button>
              </div>

              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {analytics && analytics.recentActivities.length > 0 ? (
                  analytics.recentActivities.map((log) => (
                    <div key={log.id} className="border border-white/5 rounded-lg p-3 bg-white/5 hover:bg-white/10 duration-75 flex justify-between gap-4 text-xs font-sans">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-100 bg-white/10 border border-white/10 py-0.5 px-1.5 rounded-md text-[10px]">
                            {log.action}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-normal">{log.details}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="text-[10px] font-bold text-indigo-300 bg-indigo-950/40 border border-indigo-900/40 px-2 py-0.5 rounded-md">
                          By: {log.executedBy}
                        </span>
                        <div className="text-[9px] text-slate-500 font-mono mt-1">ID: {log.id}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-xs text-slate-500">Zero active telemetry metrics logged.</div>
                )}
              </div>
            </div>
          )}

        </main>
      </div>

      {/* CRM Global Modal Drawer details log */}
      <LeadModal 
        lead={selectedLead}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        token={token || ''}
        onLeadUpdated={handleModalLeadUpdated}
      />

      {/* Visually professional copyright & environment footer */}
      <footer className="glass-panel border-t border-white/10 py-4 px-6 text-center text-[11px] text-slate-400 shrink-0 z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 font-medium">
          <span>Client Lead Management CRM Application • Fully Offline-Ready</span>
          <span>Google AI Studio Build • June 2026 Environment Sync</span>
        </div>
      </footer>

    </div>
  );
}
