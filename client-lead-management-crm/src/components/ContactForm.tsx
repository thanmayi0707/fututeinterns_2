import React, { useState, useEffect } from 'react';
import { Send, CheckCircle, HelpCircle, Loader2, RefreshCw, User, Mail, Phone, Building, MessageSquare, ShieldAlert } from 'lucide-react';

interface ContactFormProps {
  onSubmitted?: () => void;
}

export default function ContactForm({ onSubmitted }: ContactFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [leadSource, setLeadSource] = useState('Website Contact Form');
  const [message, setMessage] = useState('');
  
  // Anti-Spam state
  const [challengeId, setChallengeId] = useState('');
  const [challengeQuestion, setChallengeQuestion] = useState('Loading verification...');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [isChallengeLoading, setIsChallengeLoading] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Fetch Spam Challenge from API
  const fetchChallenge = async () => {
    setIsChallengeLoading(true);
    try {
      const res = await fetch('/api/public/spam-challenge');
      const data = await res.json();
      if (res.ok) {
        setChallengeId(data.challengeId);
        setChallengeQuestion(data.question);
        setChallengeAnswer('');
      } else {
        setError('Failed to load validation. Direct access might be blocked.');
      }
    } catch {
      setError('Connection to security server failed.');
    } finally {
      setIsChallengeLoading(false);
    }
  };

  useEffect(() => {
    fetchChallenge();
  }, []);

  const handleAutofill = () => {
    const randoms = [
      { name: 'Robert Downey', email: 'robert@starklabs.com', phone: '212-555-3000', company: 'Stark Labs', msg: 'Looking for a custom CRM deployment to sync our sales and research pipelines. Urgent proposal requested!' },
      { name: 'Clara Oswald', email: 'clara@tardisventures.co.uk', phone: '700-555-1845', company: 'Tardis Ventures', msg: 'Interested in enterprise license packages for about 120 client personnel. Need training info too.' },
      { name: 'Bruce Banner', email: 'bbanner@culvertech.org', phone: '302-555-5201', company: 'Culver Science', msg: 'Need custom software consultancy to tracking gamma research leads.' }
    ];
    const item = randoms[Math.floor(Math.random() * randoms.length)];
    setName(item.name);
    setEmail(item.email);
    setPhone(item.phone);
    setCompanyName(item.company);
    setMessage(item.msg);
    setLeadSource('Website Contact Form');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Local validation
    if (!name.trim()) return setError('Name is required');
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) return setError('Please enter a valid email address');
    if (!challengeAnswer.trim()) return setError('Please complete the anti-spam verification');

    setIsLoading(true);

    try {
      const response = await fetch('/api/public/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          companyName,
          leadSource,
          message,
          challengeId,
          challengeAnswer: parseInt(challengeAnswer, 10),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setName('');
        setEmail('');
        setPhone('');
        setCompanyName('');
        setMessage('');
        setChallengeAnswer('');
        if (onSubmitted) {
          onSubmitted();
        }
      } else {
        setError(data.error || 'Failed to submit form.');
        fetchChallenge(); // renew challenge on error
      }
    } catch {
      setError('Failed to connect to the server. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div id="contact-success-card" className="glass-card rounded-2xl border border-emerald-500/20 p-8 text-center shadow-2xl max-w-lg mx-auto transition-all duration-300 transform scale-100 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-950/40 mb-4 animate-bounce border border-emerald-800/40 text-emerald-400">
          <CheckCircle className="h-8 w-8 text-emerald-400" />
        </div>
        <h3 className="text-xl font-semibold text-white tracking-tight">Form Submitted Successfully!</h3>
        <p className="mt-3 text-sm text-slate-350 leading-relaxed">
          Thank you for reaching out to us. Your request has been logged instantly in our <strong className="text-teal-300">Client Lead CRM database</strong> under the <strong className="text-teal-300">New</strong> pipeline.
        </p>
        <div className="mt-6 flex gap-3 justify-center">
          <button
            id="reset-form-btn"
            onClick={() => {
              setSuccess(false);
              fetchChallenge();
            }}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 hover:scale-[1.02] active:scale-95 duration-100 shadow-lg shadow-indigo-600/25 cursor-pointer"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="contact-form-widget" className="glass-panel rounded-2xl border border-white/10 shadow-2xl overflow-hidden max-w-xl mx-auto backdrop-blur-md">
      {/* Visual Header */}
      <div className="bg-gradient-to-r from-indigo-950/60 via-slate-900/40 to-purple-950/60 px-6 py-5 text-white border-b border-white/5">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Enterprise Quote Request</h3>
            <p className="text-xs text-indigo-200 mt-1">Submit this form to test our live CRM lead capture pipeline immediately.</p>
          </div>
          <button
            id="demo-autofill-btn"
            type="button"
            onClick={handleAutofill}
            className="text-xs font-bold bg-white/10 hover:bg-white/20 active:scale-95 duration-100 text-white rounded-lg px-3 py-1.5 border border-white/15 flex items-center gap-1.5 cursor-pointer shadow-md"
            title="Saves manual entry for fast testing"
          >
            ⚡ Demo Autofill
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div id="contact-form-error" className="bg-rose-950/40 border-l-4 border-rose-500 p-4 rounded-r-lg flex gap-3 border border-rose-950 text-rose-200 shadow-md">
            <ShieldAlert className="h-5 w-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs font-medium">{error}</div>
          </div>
        )}

        {/* Name and Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Full Name <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <User className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                className="block w-full rounded-lg glass-input py-2 pl-9 pr-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Email Address <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="block w-full rounded-lg glass-input py-2 pl-9 pr-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Phone and Company */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Phone className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id="contact-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. (555) 000-0000"
                className="block w-full rounded-lg glass-input py-2 pl-9 pr-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Company Name
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Building className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id="contact-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enterprise Inc."
                className="block w-full rounded-lg glass-input py-2 pl-9 pr-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Lead Source */}
        <div>
          <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
            How Did You Hear About Us?
          </label>
          <select
            id="contact-source"
            value={leadSource}
            onChange={(e) => setLeadSource(e.target.value)}
            className="block w-full rounded-lg glass-input py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-900 cursor-pointer"
          >
            <option value="Website Contact Form">Website Contact Form</option>
            <option value="Referral">Referral Interface</option>
            <option value="Marketing Campaign">Marketing Campaign</option>
            <option value="Direct Outreach">Direct Outreach</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Inquiry Message */}
        <div>
          <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
            Brief Message or Inquiry Details
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute top-3 left-3">
              <MessageSquare className="h-4 w-4 text-slate-400" />
            </div>
            <textarea
              id="contact-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What solutions or quotes can we provide for your company?"
              className="block w-full rounded-lg glass-input py-2 pl-9 pr-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* CAPTCHA / Spam Shield Verification */}
        <div className="bg-white/5 rounded-xl p-4 border border-white/5 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-950/60 border border-indigo-800/40">
                <HelpCircle className="h-4 w-4 text-indigo-400" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-200">Spam Shield Verification</span>
                <p className="text-[10px] text-slate-400">Please solve to prove you are human.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-200 bg-indigo-950/60 border border-indigo-900/40 px-3 py-1.5 rounded-lg shadow-sm font-mono min-w-[70px] text-center">
                {challengeQuestion}
              </span>
              <button
                id="refresh-captcha-btn"
                type="button"
                onClick={fetchChallenge}
                disabled={isChallengeLoading}
                className="text-slate-400 hover:text-slate-200 disabled:opacity-50 transition p-1 cursor-pointer"
                title="Refresh Math Challenge"
              >
                <RefreshCw className={`h-4 w-4 ${isChallengeLoading ? 'animate-spin' : ''}`} />
              </button>
              <input
                id="contact-captcha"
                type="number"
                required
                value={challengeAnswer}
                onChange={(e) => setChallengeAnswer(e.target.value)}
                placeholder="Ans"
                className="w-16 rounded-lg glass-input py-1.5 px-2 text-sm text-center font-bold placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Buttons */}
        <button
          id="contact-submit-btn"
          type="submit"
          disabled={isLoading || isChallengeLoading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 py-2.5 text-sm font-bold text-white hover:bg-teal-500 hover:shadow-lg hover:shadow-teal-600/10 hover:scale-[1.01] active:scale-95 disabled:opacity-60 transition duration-150 cursor-pointer shadow-md"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Capture Active Lead...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit Live Quote Request
            </>
          )}
        </button>
      </form>
    </div>
  );
}
