import React, { useState, useEffect } from 'react';
import { 
  X, Save, MessageSquare, Plus, Trash2, Calendar, ClipboardList, 
  MapPin, Phone, Mail, Building, Clock, User, CheckCircle2 
} from 'lucide-react';
import { Lead, LeadStatus, Note } from '../types';

interface LeadModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  token: string;
  onLeadUpdated: () => void;
}

export default function LeadModal({ lead, isOpen, onClose, token, onLeadUpdated }: LeadModalProps) {
  // Tabs: 'history' for notes, 'edit' for details
  const [activeTab, setActiveTab] = useState<'history' | 'edit'>('history');

  // Input fields for lead details (edit tab)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [leadSource, setLeadSource] = useState('');
  const [status, setStatus] = useState<LeadStatus>('New');
  const [followUpDate, setFollowUpDate] = useState('');

  // Note fields
  const [newNote, setNewNote] = useState('');
  const [notesList, setNotesList] = useState<Note[]>([]);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isNoteAdding, setIsNoteAdding] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Synchronize on load
  useEffect(() => {
    if (lead) {
      setName(lead.name);
      setEmail(lead.email);
      setPhone(lead.phone || '');
      setCompanyName(lead.companyName || '');
      setLeadSource(lead.leadSource || 'Website Contact Form');
      setStatus(lead.status);
      setFollowUpDate(lead.followUpDate || '');
      setNotesList(lead.notes || []);
      setActiveTab('history');
      setError('');
      setSuccessMsg('');
    }
  }, [lead]);

  if (!isOpen || !lead) return null;

  // Handle Note submit and append
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setIsNoteAdding(true);
    setError('');

    try {
      const res = await fetch(`/api/leads/${lead.id}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: newNote.trim() })
      });

      const data = await res.json();
      if (res.ok) {
        setNotesList([data, ...notesList]);
        setNewNote('');
        setSuccessMsg('Note logged successfully!');
        setTimeout(() => setSuccessMsg(''), 2500);
        onLeadUpdated();
      } else {
        setError(data.error || 'Failed to add note.');
      }
    } catch {
      setError('Connection failure updating log.');
    } finally {
      setIsNoteAdding(false);
    }
  };

  // Delete note
  const handleDeleteNote = async (noteId: string) => {
    if (!window.confirm('Are you sure you want to delete this follow-up note?')) return;

    try {
      const res = await fetch(`/api/leads/${lead.id}/notes/${noteId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        setNotesList(notesList.filter(n => n.id !== noteId));
        onLeadUpdated();
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to delete note');
      }
    } catch {
      setError('Failed to delete note due to server error');
    }
  };

  // Save full lead properties edit
  const handleSaveLead = async () => {
    if (!name.trim() || !email.trim()) {
      return setError('Name and email are strictly required');
    }

    setIsSaving(true);
    setError('');

    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          companyName,
          leadSource,
          status,
          followUpDate: followUpDate || null
        })
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMsg('Lead details successfully saved.');
        setTimeout(() => setSuccessMsg(''), 2500);
        onLeadUpdated();
      } else {
        setError(data.error || 'Could not update CRM file');
      }
    } catch {
      setError('Server network issue saving detail changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusColor = (s: LeadStatus) => {
    switch (s) {
      case 'New': return 'bg-teal-950/40 text-teal-300 border-teal-800/40';
      case 'Contacted': return 'bg-amber-950/40 text-amber-300 border-amber-800/40';
      case 'Interested': return 'bg-cyan-950/40 text-cyan-300 border-cyan-800/40';
      case 'Follow-up': return 'bg-indigo-950/40 text-indigo-300 border-indigo-800/40';
      case 'Converted': return 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40';
      case 'Closed': return 'bg-slate-900/40 text-slate-300 border-slate-700/40';
      default: return 'bg-slate-900/40 text-slate-300 border-slate-700/40';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="glass-card rounded-2xl w-full max-w-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] backdrop-blur-md">
        
        {/* Header containing name and active status badge */}
        <div className="bg-white/[0.03] text-white px-6 py-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 h-10 w-10 rounded-full flex items-center justify-center font-bold text-indigo-400">
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-bold leading-none">{name}</h3>
              <p className="text-xs text-slate-400 mt-1">{companyName || 'Private Client'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-[11px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border ${getStatusColor(status)}`}>
              {status}
            </span>
            <button 
              id="close-modal-btn"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg transition hover:bg-white/10 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Selection Row */}
        <div className="bg-white/[0.01] px-6 py-1 border-b border-white/10 flex gap-4">
          <button
            id="tab-history-btn"
            onClick={() => setActiveTab('history')}
            className={`text-xs font-bold py-2 px-3 relative border-b-2 transition cursor-pointer ${
              activeTab === 'history' 
                ? 'border-indigo-400 text-indigo-400 font-extrabold' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <ClipboardList className="h-3.5 w-3.5" /> Follow-Up Logs ({notesList.length})
            </span>
          </button>

          <button
            id="tab-edit-btn"
            onClick={() => setActiveTab('edit')}
            className={`text-xs font-bold py-2 px-3 relative border-b-2 transition cursor-pointer ${
              activeTab === 'edit' 
                ? 'border-indigo-400 text-indigo-400 font-extrabold' 
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" /> Edit Profile & Pipeline
            </span>
          </button>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="bg-rose-950/40 text-rose-200 border-b border-rose-900/50 px-6 py-2 text-xs font-semibold">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="bg-emerald-950/40 text-emerald-250 border-b border-emerald-950/40 px-6 py-2 text-xs font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" /> {successMsg}
          </div>
        )}

        {/* Modal Main Frame Body (Scrollable container) */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          {/* TAB 1: Follow-Up History Logs */}
          {activeTab === 'history' && (
            <div className="space-y-5">
              {/* Note Posting Box */}
              <form onSubmit={handleAddNote} className="space-y-2 bg-white/[0.02] border border-white/10 rounded-xl p-4">
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  Log Communication Note / Follow-Up Reminder
                </label>
                <div className="relative">
                  <textarea
                    id="new-note-input"
                    rows={2}
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Enter phone log notes, meeting summary, follow-up parameters..."
                    className="block w-full bg-slate-950/50 rounded-lg border border-white/10 py-2 px-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex justify-between items-center pt-1">
                  <div className="text-[10px] text-slate-450 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> Auto-logged under System Admin
                  </div>
                  <button
                    id="save-note-btn"
                    type="submit"
                    disabled={isNoteAdding || !newNote.trim()}
                    className="inline-flex items-center justify-center gap-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-xs font-bold text-white py-1.5 px-3 rounded-lg transition cursor-pointer shadow-lg shadow-indigo-600/10"
                  >
                    <Plus className="h-3 w-3" /> Log Note
                  </button>
                </div>
              </form>

              {/* Communication log feed */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">History Logs Trail</h4>
                
                {notesList.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-500 border border-dashed border-white/10 rounded-xl">
                    No communication history currently recorded for this lead.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {notesList.map((note) => (
                      <div key={note.id} className="border border-white/10 rounded-xl p-3 bg-white/[0.01] hover:bg-white/[0.04] duration-300 flex justify-between gap-3 group">
                        <div className="space-y-1">
                          <p className="text-xs text-slate-2050 leading-relaxed font-sans">{note.content}</p>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400">
                            <span className="font-semibold text-slate-300 bg-white/10 py-0.5 px-1.5 rounded-md border border-white/5">
                              {note.createdBy}
                            </span>
                            <span>•</span>
                            <span>{new Date(note.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                        <button
                          id={`delete-note-lbl-${note.id}`}
                          onClick={() => handleDeleteNote(note.id)}
                          className="text-slate-500 hover:text-rose-450 p-1 rounded hover:bg-white/5 transition duration-100 h-fit cursor-pointer self-center"
                          title="Delete note log entry"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Edit Lead details */}
          {activeTab === 'edit' && (
            <div className="space-y-4">
              
              {/* Properties Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Contact Name
                  </label>
                  <input
                    id="edit-lead-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    id="edit-lead-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <input
                    id="edit-lead-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Company Name
                  </label>
                  <input
                    id="edit-lead-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Lead Source
                  </label>
                  <select
                    id="edit-lead-source"
                    value={leadSource}
                    onChange={(e) => setLeadSource(e.target.value)}
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-sm focus:outline-none bg-slate-900 cursor-pointer text-slate-200 font-semibold"
                  >
                    <option value="Website Contact Form">Website Contact Form</option>
                    <option value="Referral">Referral</option>
                    <option value="Marketing Campaign">Marketing Campaign</option>
                    <option value="Direct Outreach">Direct Outreach</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Lead Status Workflow
                  </label>
                  <select
                    id="edit-lead-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as LeadStatus)}
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-sm font-semibold focus:outline-none bg-slate-900 cursor-pointer text-indigo-400"
                  >
                    <option value="New">New Lead</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Interested">Interested / Qualified</option>
                    <option value="Follow-up">Follow-up Pending</option>
                    <option value="Converted">Converted Opportunity (Won)</option>
                    <option value="Closed">Closed / Terminated</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" /> Schedule Follow-up Date
                  </label>
                  <input
                    id="edit-lead-followup"
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="block w-full rounded-lg glass-input py-1.5 px-3 text-sm focus:outline-none bg-slate-900 text-slate-200"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Sets follow-up flag logic in security dashboard counters.</p>
                </div>
              </div>

              {/* Action row */}
              <div className="pt-4 border-t border-white/10 flex justify-end">
                <button
                  id="save-lead-details-btn"
                  onClick={handleSaveLead}
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-xs font-bold text-white py-2 px-4 rounded-lg transition duration-75 cursor-pointer shadow-lg shadow-indigo-600/25"
                >
                  <Save className="h-4 w-4" /> {isSaving ? 'Saving Changes...' : 'Save Lead Profile'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer info indicating creation date */}
        <div className="bg-white/[0.02] border-t border-white/10 px-6 py-3 text-[10.5px] text-slate-500 flex justify-between">
          <span>Lead ID: {lead.id}</span>
          <span>Captured: {new Date(lead.createdAt).toLocaleString()}</span>
        </div>

      </div>
    </div>
  );
}
