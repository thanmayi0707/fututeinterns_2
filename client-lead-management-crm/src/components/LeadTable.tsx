import React, { useState } from 'react';
import { 
  Search, Filter, ArrowUpDown, Eye, Trash2, Plus, Download, 
  UserPlus, Mail, Phone, Calendar, RefreshCw, Layers, ShieldCheck, AlertCircle, X
} from 'lucide-react';
import { Lead, LeadStatus } from '../types';

interface LeadTableProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onStatusChange: (id: string, newStatus: LeadStatus) => void;
  onDeleteLead: (id: string) => void;
  onRefresh: () => void;
  onAddManualLead: (leadData: { 
    name: string; 
    email: string; 
    phone: string; 
    companyName: string; 
    leadSource: string; 
    status: LeadStatus; 
    followUpDate: string; 
    notes: string 
  }) => Promise<boolean>;
  onExportCSV: () => void;
  onSeedTestData: () => void;
  isLoading: boolean;
  activeStatusFilter: string;
  setActiveStatusFilter: (status: string) => void;
}

export default function LeadTable({
  leads,
  onSelectLead,
  onStatusChange,
  onDeleteLead,
  onRefresh,
  onAddManualLead,
  onExportCSV,
  onSeedTestData,
  isLoading,
  activeStatusFilter,
  setActiveStatusFilter
}: LeadTableProps) {
  const [search, setSearch] = useState('');
  const [activeSourceFilter, setActiveSourceFilter] = useState('');
  const [activeSort, setActiveSort] = useState('date_desc');

  // Manual Lead Creation overlay state
  const [isAddingManual, setIsAddingManual] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newSource, setNewSource] = useState('Direct Outreach');
  const [newStatus, setNewStatus] = useState<LeadStatus>('New');
  const [newFollowUp, setNewFollowUp] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!newName.trim() || !newEmail.trim()) {
      return setFormError('Name and email are required to open a lead record.');
    }

    setIsSubmitting(true);
    const success = await onAddManualLead({
      name: newName,
      email: newEmail,
      phone: newPhone,
      companyName: newCompany,
      leadSource: newSource,
      status: newStatus,
      followUpDate: newFollowUp,
      notes: newNotes
    });

    setIsSubmitting(false);
    if (success) {
      setIsAddingManual(false);
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewCompany('');
      setNewSource('Direct Outreach');
      setNewStatus('New');
      setNewFollowUp('');
      setNewNotes('');
    } else {
      setFormError('Failed to create manual lead file. Verify details are unique.');
    }
  };

  // Perform client side search and filters
  const filtered = leads.filter(lead => {
    // Search filter (Name, Email, Company, Phone)
    const matchesSearch = 
      lead.name.toLowerCase().includes(search.toLowerCase()) ||
      lead.email.toLowerCase().includes(search.toLowerCase()) ||
      (lead.companyName || '').toLowerCase().includes(search.toLowerCase()) ||
      (lead.phone || '').toLowerCase().includes(search.toLowerCase());

    // Status filter
    const matchesStatus = activeStatusFilter === '' || lead.status === activeStatusFilter;

    // Source filter
    const matchesSource = activeSourceFilter === '' || lead.leadSource === activeSourceFilter;

    return matchesSearch && matchesStatus && matchesSource;
  });

  // Apply visual sorting directly on filtered results representation
  const sortedLeads = [...filtered].sort((a, b) => {
    if (activeSort === 'date_desc') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (activeSort === 'date_asc') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (activeSort === 'name_asc') {
      return a.name.localeCompare(b.name);
    }
    if (activeSort === 'name_desc') {
      return b.name.localeCompare(a.name);
    }
    return 0;
  });

  const getStatusBadge = (s: LeadStatus) => {
    switch (s) {
      case 'New': return 'bg-teal-950/40 text-teal-300 border-teal-850/40';
      case 'Contacted': return 'bg-amber-950/40 text-amber-300 border-amber-850/40';
      case 'Interested': return 'bg-cyan-950/40 text-cyan-300 border-cyan-850/40';
      case 'Follow-up': return 'bg-indigo-950/40 text-indigo-300 border-indigo-850/40';
      case 'Converted': return 'bg-emerald-950/40 text-emerald-300 border-emerald-850/40';
      case 'Closed': return 'bg-slate-900/40 text-slate-300 border-slate-750/40';
      default: return 'bg-slate-900/40 text-slate-300 border-slate-750/40';
    }
  };

  return (
    <div id="leads-manager-root" className="glass-panel rounded-2xl shadow-2xl border border-white/10 overflow-hidden backdrop-blur-md">
      
      {/* Control Header with search, source select, sorting and action triggers */}
      <div className="p-5 border-b border-white/10 space-y-4 bg-white/[0.02]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-indigo-400" /> Lead Pipeline Registry
            </h3>
            <p className="text-xs text-slate-350 mt-1">Manage, update statuses, and log client history across your active funnel.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              id="export-csv-btn"
              onClick={onExportCSV}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3.5 py-1.5 text-xs font-bold text-slate-300 shadow-md cursor-pointer transition duration-150"
              title="Download Leads database as CSV format"
            >
              <Download className="h-3.5 w-3.5 text-slate-300" /> Export CSV
            </button>
            <button
              id="open-manual-form-btn"
              onClick={() => setIsAddingManual(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-750 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 cursor-pointer transition duration-150 hover:scale-[1.01]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Lead
            </button>
            <button
              id="table-refresh-btn"
              onClick={onRefresh}
              className="inline-flex items-center rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-2.5 py-1.5 text-xs text-slate-300 cursor-pointer transition"
              title="Refresh database records"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Filter controls row */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative col-span-1 sm:col-span-1.5">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              id="leads-search-input"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads database..."
              className="block w-full rounded-lg glass-input py-1.5 pl-9 pr-3 text-xs placeholder-slate-450 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-900/30"
            />
          </div>

          {/* Status selector */}
          <div>
            <select
              id="filter-status-select"
              value={activeStatusFilter}
              onChange={(e) => setActiveStatusFilter(e.target.value)}
              className="block w-full rounded-lg glass-input py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-505 bg-slate-900 cursor-pointer text-slate-200"
            >
              <option value="">All Statuses (Funnel)</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Interested">Interested</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Converted">Converted</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          {/* Lead Source selector */}
          <div>
            <select
              id="filter-source-select"
              value={activeSourceFilter}
              onChange={(e) => setActiveSourceFilter(e.target.value)}
              className="block w-full rounded-lg glass-input py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-505 bg-slate-900 cursor-pointer text-slate-200"
            >
              <option value="">All Lead Sources</option>
              <option value="Website Contact Form">Website Contact Form</option>
              <option value="Referral">Referral</option>
              <option value="Marketing Campaign">Marketing Campaign</option>
              <option value="Direct Outreach">Direct Outreach</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Sorting direction */}
          <div>
            <select
              id="table-sort-select"
              value={activeSort}
              onChange={(e) => setActiveSort(e.target.value)}
              className="block w-full rounded-lg glass-input py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-550 bg-slate-900 cursor-pointer text-slate-200"
            >
              <option value="date_desc">Created: Newest First</option>
              <option value="date_asc">Created: Oldest First</option>
              <option value="name_asc">Name: A to Z</option>
              <option value="name_desc">Name: Z to A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Manual Creation Overlay Modal */}
      {isAddingManual && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card rounded-2xl w-full max-w-lg border border-white/10 shadow-2xl overflow-hidden backdrop-blur-md">
            <div className="bg-gradient-to-r from-indigo-950/50 to-purple-950/50 text-white px-6 py-4 flex items-center justify-between border-b border-white/5">
              <h3 className="text-base font-bold flex items-center gap-2">
                <UserPlus className="h-4.5 w-4.5 text-indigo-400" /> Add Manual Business Lead
              </h3>
              <button 
                id="close-manual-form-btn"
                onClick={() => setIsAddingManual(false)} 
                className="text-slate-350 hover:text-white p-1 rounded transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateManualSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="bg-rose-950/45 text-rose-200 text-xs px-3.5 py-2.5 rounded-lg border-l-4 border-rose-500 border border-rose-900/40 font-semibold shadow-md">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                    Contact Name *
                  </label>
                  <input
                    id="manual-lead-name"
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="John Doe"
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                    Email Address *
                  </label>
                  <input
                    id="manual-lead-email"
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="john@company.com"
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                    Phone Number
                  </label>
                  <input
                    id="manual-lead-phone"
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="555-0199"
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                    Company Name
                  </label>
                  <input
                    id="manual-lead-company"
                    type="text"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="Acme Corp"
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                    Lead Source
                  </label>
                  <select
                    id="manual-lead-source"
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    className="block w-full rounded-lg glass-input py-1.5 px-2 bg-slate-900 text-xs text-slate-200 cursor-pointer"
                  >
                    <option value="Direct Outreach">Direct Outreach</option>
                    <option value="Website Contact Form">Website Contact Form</option>
                    <option value="Referral">Referral</option>
                    <option value="Marketing Campaign">Marketing Campaign</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                    Status funnels
                  </label>
                  <select
                    id="manual-lead-status"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as LeadStatus)}
                    className="block w-full rounded-lg glass-input py-1.5 px-2 bg-slate-900 text-xs font-semibold text-teal-300 cursor-pointer"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Interested">Interested</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Converted">Converted</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                  Schedule Follow-Up Date
                </label>
                <input
                  id="manual-lead-followup"
                  type="date"
                  value={newFollowUp}
                  onChange={(e) => setNewFollowUp(e.target.value)}
                  className="block w-full rounded-lg glass-input py-1.5 px-3 text-xs text-slate-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wide mb-1">
                  Initial History Note / Context
                </label>
                <textarea
                  id="manual-lead-notes"
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Discussed requirements face-to-face..."
                  className="block w-full rounded-lg glass-input py-1.5 px-3 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  id="cancel-manual-lead-btn"
                  type="button"
                  onClick={() => setIsAddingManual(false)}
                  className="rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="submit-manual-lead-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-bold text-white cursor-pointer shadow-lg shadow-indigo-600/25"
                >
                  {isSubmitting ? 'Recording...' : 'Insert Lead Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Responsive Table */}
      <div className="overflow-x-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
            <p className="text-xs text-slate-400 font-medium font-sans">Synchronizing CRM Lead Pipeline...</p>
          </div>
        ) : sortedLeads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <AlertCircle className="h-10 w-10 text-slate-500 mb-2" />
            <h4 className="text-sm font-bold text-white">Zero Active Leads Found</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">No lead files match your active pipeline searches or filters. You can generate seed test data instantly.</p>
            <button
              id="seed-historical-leads-btn"
              onClick={onSeedTestData}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-150 text-xs font-bold text-white px-4 py-2 shadow-lg shadow-indigo-600/25 cursor-pointer hover:scale-[1.01] transition duration-100"
            >
              ⚡ Load Sample CRM Pipelines
            </button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-[10px] font-bold text-slate-350 uppercase tracking-widest border-b border-white/10">
                <th className="py-3 px-4">Contact Profile</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Lead Source</th>
                <th className="py-3 px-4">Pipeline Status</th>
                <th className="py-3 px-4">Follow-up</th>
                <th className="py-3 px-4">Logged At</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-slate-300">
              {sortedLeads.map((lead) => (
                <tr 
                  key={lead.id} 
                  id={`lead-record-row-${lead.id}`}
                  className="hover:bg-white/[0.04] duration-150 border-b border-white/5"
                  title="Double click to edit details"
                  onDoubleClick={() => onSelectLead(lead)}
                >
                  
                  {/* Name and email */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full bg-indigo-950/50 text-indigo-300 font-extrabold flex items-center justify-center text-xs border border-indigo-900/40 shadow-sm">
                        {lead.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="leading-tight">
                        <span className="font-bold text-white hover:text-indigo-400 duration-100 cursor-pointer" onClick={() => onSelectLead(lead)}>
                          {lead.name}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                          <Mail className="h-3 w-3 text-slate-500" /> {lead.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Company */}
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-200">{lead.companyName || '—'}</span>
                    {lead.phone && (
                      <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                        <Phone className="h-3 w-3 text-slate-500" /> {lead.phone}
                      </div>
                    )}
                  </td>

                  {/* Source */}
                  <td className="py-3 px-4">
                    <span className="text-[11px] font-bold text-slate-300 bg-white/10 px-2.5 py-0.5 rounded-md border border-white/5">
                      {lead.leadSource}
                    </span>
                  </td>

                  {/* Status Dropdown selector */}
                  <td className="py-3 px-4">
                    <select
                      id={`lead-inline-status-${lead.id}`}
                      value={lead.status}
                      onChange={(e) => onStatusChange(lead.id, e.target.value as LeadStatus)}
                      className={`text-[11px] font-extrabold rounded-full border px-2.5 py-0.5 focus:outline-none select-none bg-slate-900 font-mono cursor-pointer ${getStatusBadge(lead.status)}`}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Interested">Interested</option>
                      <option value="Follow-up">Follow-up</option>
                      <option value="Converted">Converted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </td>

                  {/* Follow-up date */}
                  <td className="py-3 px-4 font-bold text-[11px]">
                    {lead.followUpDate ? (
                      <span className="text-indigo-300 flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-indigo-400" /> {lead.followUpDate}
                      </span>
                    ) : (
                      <span className="text-slate-500">Unscheduled</span>
                    )}
                  </td>

                  {/* Created Stamp */}
                  <td className="py-3 px-4 text-slate-400 text-[10px]">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </td>

                  {/* Table Actions */}
                  <td className="py-3 px-4 text-right">
                    <div className="flex gap-1.5 justify-end">
                      <button
                        id={`view-lead-btn-${lead.id}`}
                        onClick={() => onSelectLead(lead)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-indigo-400 hover:bg-white/5 transition cursor-pointer"
                        title="View communication details & logs"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        id={`delete-lead-btn-${lead.id}`}
                        onClick={() => onDeleteLead(lead.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-white/5 transition cursor-pointer"
                        title="Permanently remove lead from index"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Numerical count summary row */}
      {sortedLeads.length > 0 && (
        <div className="bg-white/[0.02] px-5 py-3 border-t border-white/10 text-[11px] text-slate-400 flex justify-between items-center">
          <span>Showing <strong>{sortedLeads.length}</strong> of <strong>{leads.length}</strong> leads filtered.</span>
          <span className="text-slate-500 font-bold">Double-click any lead row to edit or view full logs.</span>
        </div>
      )}

    </div>
  );
}
