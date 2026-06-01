import React, { useState } from 'react';
import { LogIn, Key, Loader2, ShieldCheck, Mail, Info, ArrowUpRight } from 'lucide-react';

interface AdminLoginProps {
  onSuccess: (token: string, admin: { id: string; email: string; name: string }) => void;
}

export default function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('admin@crm.com');
  const [password, setPassword] = useState('admin123');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        onSuccess(data.token, data.admin);
      } else {
        setError(data.error || 'Invalid credentials. Please double check.');
      }
    } catch {
      setError('Connection to security server failed. Please check backend execution status.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="admin-login-wrapper" className="max-w-md w-full mx-auto">
      <div className="glass-panel rounded-2xl shadow-2xl overflow-hidden border border-white/10 backdrop-blur-md">
        {/* Banner */}
        <div className="bg-gradient-to-r from-indigo-950/60 to-purple-950/60 px-6 py-8 text-center text-white relative border-b border-white/5">
          <div className="absolute top-4 right-4 bg-emerald-950/40 text-emerald-300 border border-emerald-900/40 rounded-full px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" /> Secure CRM
          </div>
          <h3 className="text-xl font-bold tracking-tight">Staff CRM Portal</h3>
          <p className="text-xs text-slate-300 mt-1">Authorized CRM personnel only. Please sign in below.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div id="login-error" className="bg-rose-950/45 border-l-4 border-rose-500 p-3.5 rounded-r-lg text-xs leading-relaxed text-rose-200 border border-rose-900/40 font-medium shadow-md">
              {error}
            </div>
          )}

          {/* Seed credentials assistance alert */}
          <div className="bg-indigo-950/30 border border-indigo-500/20 rounded-xl p-3.5 flex gap-2.5 shadow-md">
            <Info className="h-5 w-5 text-indigo-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-indigo-300 block">Preview Credentials</span>
              <p className="text-[11px] text-slate-300 leading-relaxed mt-0.5">
                The CRM database has been fully seeded with a default testing admin account:
              </p>
              <div className="mt-2 text-[10.5px] font-mono text-indigo-200 flex flex-wrap gap-x-4 gap-y-1">
                <span><strong>Email:</strong> admin@crm.com</span>
                <span><strong>Password:</strong> admin123</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Mail className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@crm.com"
                className="block w-full rounded-lg glass-input py-2 pl-9 pr-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Secure Pin/Password
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Key className="h-4 w-4 text-slate-400" />
              </div>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="block w-full rounded-lg glass-input py-2 pl-9 pr-3 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-500/20 hover:scale-[1.01] active:scale-95 disabled:opacity-60 transition duration-150 cursor-pointer text-center"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Authorizing Security Token...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Access CRM Terminal
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
