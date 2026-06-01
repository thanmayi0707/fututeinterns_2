import React from 'react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
  PieChart, Pie, Cell, Legend, CartesianGrid 
} from 'recharts';

interface ChartDataItem {
  name: string;
  value: number;
}

interface LeadChartsProps {
  statusData: ChartDataItem[];
  sourceData: ChartDataItem[];
}

const COLORS = ['#0d9488', '#d97706', '#0891b2', '#4f46e5', '#10b981', '#64748b'];

export default function LeadCharts({ statusData, sourceData }: LeadChartsProps) {
  // Check if any data exists to render
  const totalStatusLeads = statusData.reduce((acc, curr) => acc + curr.value, 0);
  const totalSourceLeads = sourceData.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div id="analytics-charts-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      {/* 1. Funnel Stages Bar Chart */}
      <div className="glass-card rounded-2xl border border-white/10 p-5 shadow-xl backdrop-blur-md">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Pipeline Funnel Distribution</h4>
        {totalStatusLeads === 0 ? (
          <div className="flex h-[220px] items-center justify-center text-xs text-slate-500">
            No pipeline data available.
          </div>
        ) : (
          <div className="h-[220px] w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.05)" />
                <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} />
                <YAxis stroke="#94a3b8" allowDecimals={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Bar dataKey="value" fill="#0d9488" radius={[4, 4, 0, 0]} maxBarSize={45}>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 2. Lead Sources Pie Chart */}
      <div className="glass-card rounded-2xl border border-white/10 p-5 shadow-xl backdrop-blur-md">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Lead Capture Channels (Acquisition)</h4>
        {totalSourceLeads === 0 ? (
          <div className="flex h-[220px] items-center justify-center text-xs text-slate-500">
            No acquisition source data available.
          </div>
        ) : (
          <div className="h-[220px] w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceData.filter(d => d.value > 0)}
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {sourceData.filter(d => d.value > 0).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  align="center"
                  iconType="circle"
                  iconSize={7}
                  wrapperStyle={{ paddingTop: '10px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

    </div>
  );
}
