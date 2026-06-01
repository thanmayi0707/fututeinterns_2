import React from 'react';
import { Users, FilePlus, PhoneCall, CheckCircle2, AlertCircle } from 'lucide-react';
import { CRMAnalytics } from '../types';

interface DashboardStatsProps {
  analytics: CRMAnalytics;
  onSelectStatusFilter?: (status: string) => void;
  activeStatusFilter?: string;
}

export default function DashboardStats({ analytics, onSelectStatusFilter, activeStatusFilter }: DashboardStatsProps) {
  const { summary } = analytics;

  const statItems = [
    {
      label: 'Total Leads',
      value: summary.totalLeads,
      icon: Users,
      color: 'blue',
      statusValue: '',
      bgClass: 'bg-slate-900/40 border-slate-700/40',
      textClass: 'text-white',
      iconBg: 'bg-slate-800/60 text-slate-200',
      activeClass: 'ring-2 ring-indigo-500'
    },
    {
      label: 'New Leads',
      value: summary.newLeads,
      icon: FilePlus,
      color: 'emerald',
      statusValue: 'New',
      bgClass: 'bg-teal-950/40 border-teal-900/40',
      textClass: 'text-teal-300',
      iconBg: 'bg-teal-950/60 text-teal-300',
      activeClass: 'ring-2 ring-teal-500'
    },
    {
      label: 'Contacted',
      value: summary.contactedLeads,
      icon: PhoneCall,
      color: 'amber',
      statusValue: 'Contacted',
      bgClass: 'bg-amber-950/40 border-amber-900/40',
      textClass: 'text-amber-300',
      iconBg: 'bg-amber-950/60 text-amber-300',
      activeClass: 'ring-2 ring-amber-500'
    },
    {
      label: 'Converted Leads',
      value: summary.convertedLeads,
      icon: CheckCircle2,
      color: 'emerald',
      statusValue: 'Converted',
      bgClass: 'bg-emerald-950/40 border-emerald-900/40',
      textClass: 'text-emerald-300',
      iconBg: 'bg-emerald-950/60 text-emerald-300',
      activeClass: 'ring-2 ring-emerald-500'
    },
    {
      label: 'Follow-ups Pending',
      value: summary.followUpLeads,
      icon: AlertCircle,
      color: 'indigo',
      statusValue: 'Follow-up',
      bgClass: 'bg-indigo-950/40 border-indigo-900/40',
      textClass: 'text-indigo-300',
      iconBg: 'bg-indigo-950/60 text-indigo-300',
      activeClass: 'ring-2 ring-indigo-500'
    }
  ];

  return (
    <div id="dashboard-stats-grid" className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {statItems.map((item, idx) => {
        const Icon = item.icon;
        const isActive = activeStatusFilter === item.statusValue;
        return (
          <button
            key={idx}
            id={`stat-card-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
            onClick={() => onSelectStatusFilter?.(item.statusValue)}
            className={`text-left rounded-xl border p-4 shadow-xl backdrop-blur-md hover:scale-[1.03] active:scale-95 duration-150 cursor-pointer flex flex-col justify-between ${
              item.bgClass
            } ${isActive ? item.activeClass : ''}`}
          >
            <div className="flex justify-between items-start w-full">
              <span className="text-[11px] font-bold text-slate-300 tracking-wide uppercase leading-tight">
                {item.label}
              </span>
              <div className={`p-1.5 rounded-lg border border-white/5 ${item.iconBg}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className={`text-2xl font-extrabold tracking-tight ${item.textClass}`}>
                {item.value}
              </span>
            </div>
            <div className="mt-1">
              <span className="text-[10px] text-slate-400 font-bold hover:text-slate-300">
                {isActive ? 'Active status filter' : 'Click to filter'}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
