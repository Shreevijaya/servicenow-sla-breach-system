/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Incident } from '../types';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  TrendingUp, 
  Users, 
  Clock, 
  ListTodo,
  ExternalLink
} from 'lucide-react';

interface DashboardViewProps {
  incidents: Incident[];
  onSelectIncident: (id: string) => void;
  setCurrentTab: (tab: string) => void;
}

export default function DashboardView({ incidents, onSelectIncident, setCurrentTab }: DashboardViewProps) {
  // 1. Calculations based on active incident states
  const totalIncidents = incidents.length;
  const healthyCount = incidents.filter(i => i.u_sla_status === 'Within SLA').length;
  const atRiskCount = incidents.filter(i => i.u_sla_status === 'At Risk').length;
  const breachedCount = incidents.filter(i => i.u_sla_status === 'Breached').length;
  
  // Pending justifications are breached incidents with NO u_justification entered
  const pendingJustifications = incidents.filter(i => i.u_sla_status === 'Breached' && !i.u_justification);
  const pendingCount = pendingJustifications.length;

  const totalWarnings = incidents.filter(i => i.u_sla_status !== 'Within SLA').length;
  const acknowledgedCount = incidents.filter(i => i.u_sla_status !== 'Within SLA' && i.u_acknowledged).length;
  const ackRate = totalWarnings > 0 ? Math.round((acknowledgedCount / totalWarnings) * 100) : 100;

  // 2. Breach Reason counters mapping
  const breachReasonCounts: { [key: string]: number } = {
    "Technical Complexity / Unexpected Obstacles": 0,
    "Awaiting Vendor Support (3rd Party)": 0,
    "Awaiting Customer Response / Feedback": 0,
    "Staffing Shortage / High Queue Volume": 0,
    "Incorrect Initial Assignment Group": 0,
  };

  // Populate from mock state
  incidents.forEach(inc => {
    if (inc.u_breach_reason && breachReasonCounts[inc.u_breach_reason] !== undefined) {
      breachReasonCounts[inc.u_breach_reason]++;
    }
  });

  const breachReasonEntries = Object.entries(breachReasonCounts);
  const maxReasonCount = Math.max(...breachReasonEntries.map(([_, count]) => count), 1);

  // 3. Render Dashboard View
  return (
    <div className="flex-1 bg-slate-50 p-6 overflow-y-auto font-sans" id="dashboard-view-container">
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4 mb-6">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-1 bg-blue-600 rounded-full"></div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Performance Analytics Dashboard</h2>
            <p className="text-xs text-slate-500 mt-0.5">SLA Breach Awareness & ITIL Compliance Metrics Hub</p>
          </div>
        </div>
        <div className="text-xs font-mono text-slate-400 mt-2 sm:mt-0 flex items-center space-x-1.5">
          <Clock className="w-3.5 h-3.5 text-blue-600" />
          <span>Real-time dashboard updates active</span>
        </div>
      </div>

      {/* 4. Scorecard Grid (KPI Widgets) */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
        {/* KPI 1 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Open Tickets</span>
            <ListTodo className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-slate-850 font-display leading-none">{totalIncidents}</p>
            <div className="w-full h-1 bg-slate-100 mt-3 rounded-full overflow-hidden">
              <div className="h-full w-full bg-slate-400"></div>
            </div>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Healthy SLA</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-slate-800 font-display leading-none">{healthyCount}</p>
            <div className="w-full h-1 bg-slate-100 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: totalIncidents > 0 ? `${(healthyCount / totalIncidents) * 100}%` : '100%' }}></div>
            </div>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">At Risk SLA</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-amber-500 font-display leading-none">{atRiskCount}</p>
            <div className="w-full h-1 bg-slate-100 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-amber-450" style={{ width: totalIncidents > 0 ? `${(atRiskCount / totalIncidents) * 100}%` : '0%' }}></div>
            </div>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-red-600">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Breached SLA</span>
            <ShieldAlert className="w-4 h-4 text-red-500" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-red-500 font-display leading-none">{breachedCount}</p>
            <div className="w-full h-1 bg-slate-100 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-red-500" style={{ width: totalIncidents > 0 ? `${(breachedCount / totalIncidents) * 100}%` : '0%' }}></div>
            </div>
          </div>
        </div>

        {/* KPI 5 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-blue-600">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pending Justify</span>
            <FileText className="w-4 h-4 text-blue-500" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-blue-600 font-display leading-none">{pendingCount}</p>
            <div className="w-full h-1 bg-slate-100 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500" style={{ width: breachedCount > 0 ? `${(pendingCount / breachedCount) * 100}%` : '0%' }}></div>
            </div>
          </div>
        </div>

        {/* KPI 6 */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-blue-600">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">VA Ack Rate</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-slate-800 font-display leading-none">{ackRate}%</p>
            <div className="w-full h-1 bg-slate-100 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600" style={{ width: `${ackRate}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Charts Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 text-xs">
        {/* Chart A: Line Chart of SLA Compliance Trends */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 lg:col-span-7 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 flex items-center space-x-1.5 text-xs">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span>SLA Compliance Trends (6-Month Performance)</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Calculated as (Within SLA / Resolved incidents) * 100</p>
          </div>

          <div className="mt-4 h-56 relative w-full flex items-center justify-center">
            {/* Custom SVG Line Chart */}
            <svg viewBox="0 0 500 220" className="w-full h-full text-slate-300 font-mono text-[9px] font-bold select-none overflow-visible">
              {/* Grid Lines */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="#f8fafc" strokeWidth="1" />
              <line x1="40" y1="60" x2="480" y2="60" stroke="#f8fafc" strokeWidth="1" />
              <line x1="40" y1="100" x2="480" y2="100" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3,3" />
              <line x1="40" y1="140" x2="480" y2="140" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="40" y1="180" x2="480" y2="180" stroke="#cbd5e1" strokeWidth="1" />

              {/* Y Axis Labels */}
              <text x="15" y="24" fill="#94a3b8">100%</text>
              <text x="20" y="64" fill="#94a3b8">90%</text>
              <text x="20" y="104" fill="#94a3b8">80%</text>
              <text x="20" y="144" fill="#94a3b8">70%</text>
              <text x="20" y="184" fill="#64748b">60%</text>

              {/* X Axis Labels */}
              <text x="40" y="200" fill="#64748b" textAnchor="middle">Jan</text>
              <text x="128" y="200" fill="#64748b" textAnchor="middle">Feb</text>
              <text x="216" y="200" fill="#64748b" textAnchor="middle">Mar</text>
              <text x="304" y="200" fill="#64748b" textAnchor="middle">Apr</text>
              <text x="392" y="200" fill="#64748b" textAnchor="middle">May</text>
              <text x="480" y="200" fill="#64748b" textAnchor="middle">Jun</text>

              {/* Line Graph Area Shadow */}
              <path 
                d="M 40,68 L 128,76 L 216,60 L 304,88 L 392,52 L 480,40 L 480,180 L 40,180 Z" 
                fill="url(#trend-gradient)" 
                opacity="0.1"
              />

              {/* Gradient definition */}
              <defs>
                <linearGradient id="trend-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Line Connection */}
              <path 
                d="M 40,68 L 128,76 L 216,60 L 304,88 L 392,52 L 480,40" 
                fill="none" 
                stroke="#2563eb" 
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Points Markers */}
              <circle cx="40" cy="68" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="128" cy="76" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="216" cy="60" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="304" cy="88" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="392" cy="52" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="480" cy="40" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />

              {/* Values text on markers */}
              <text x="40" y="54" fill="#2563eb" textAnchor="middle" fontWeight="bold">88%</text>
              <text x="128" y="62" fill="#2563eb" textAnchor="middle" fontWeight="bold">86%</text>
              <text x="216" y="46" fill="#2563eb" textAnchor="middle" fontWeight="bold">90%</text>
              <text x="304" y="104" fill="#2563eb" textAnchor="middle" fontWeight="bold">83%</text>
              <text x="392" y="38" fill="#2563eb" textAnchor="middle" fontWeight="bold">92%</text>
              <text x="480" y="26" fill="#2563eb" textAnchor="middle" fontWeight="bold">95%</text>
            </svg>
          </div>
        </div>

        {/* Chart B: SLA Status Donut Chart */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 lg:col-span-5 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-850 text-xs">SLA Active Status Distribution</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Real-time status ratio of open incidents</p>
          </div>

          <div className="my-3 flex items-center justify-center">
            {totalIncidents > 0 ? (
              <div className="relative w-36 h-36">
                {/* SVG Donut Circle */}
                <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                  {/* Background track */}
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f8fafc" strokeWidth="16" />
                  
                  {/* Dynamic arcs based on state counts */}
                  {/* 1. Within SLA */}
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    fill="transparent" 
                    stroke="#10b981" 
                    strokeWidth="16" 
                    strokeDasharray={`${(healthyCount / totalIncidents) * 251.2} 251.2`} 
                    strokeDashoffset={0}
                  />

                  {/* 2. At Risk */}
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    fill="transparent" 
                    stroke="#f59e0b" 
                    strokeWidth="16" 
                    strokeDasharray={`${(atRiskCount / totalIncidents) * 251.2} 251.2`} 
                    strokeDashoffset={`-${(healthyCount / totalIncidents) * 251.2}`}
                  />

                  {/* 3. Breached */}
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    fill="transparent" 
                    stroke="#ef4444" 
                    strokeWidth="16" 
                    strokeDasharray={`${(breachedCount / totalIncidents) * 251.2} 251.2`} 
                    strokeDashoffset={`-${((healthyCount + atRiskCount) / totalIncidents) * 251.2}`}
                  />
                </svg>
                {/* Center text of donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center font-sans">
                  <span className="text-xl font-bold text-slate-800 leading-none">{totalIncidents}</span>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1.5">Total Cases</span>
                </div>
              </div>
            ) : (
              <div className="h-36 flex items-center justify-center text-slate-400 italic">No Active Records</div>
            )}
          </div>

          {/* Color Indicators Legend */}
          <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-[10px] text-slate-500 font-semibold">
            <div className="text-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block mr-1 align-middle"></span>
              <span className="align-middle">Healthy ({healthyCount})</span>
            </div>
            <div className="text-center">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block mr-1 align-middle"></span>
              <span className="align-middle">Risk ({atRiskCount})</span>
            </div>
            <div className="text-center">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block mr-1 align-middle"></span>
              <span className="align-middle">Breach ({breachedCount})</span>
            </div>
          </div>
        </div>
      </div>

      {/* 6. Lower Row Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
        {/* Left: Breach Reasons Breakdown (7 columns) */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 lg:col-span-7">
          <div className="mb-4">
            <h3 className="font-bold text-slate-800 text-xs">Breach Reason Breakdown (Pareto Analysis)</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Categorization of audit log reasons submitted by technicians</p>
          </div>

          <div className="space-y-4">
            {breachReasonEntries.map(([reason, count]) => {
              const pct = Math.round((count / maxReasonCount) * 100);
              return (
                <div key={reason}>
                  <div className="flex items-center justify-between font-medium text-[11px] mb-1.5">
                    <span className="text-slate-600 font-medium line-clamp-1 pr-4">{reason}</span>
                    <span className="font-semibold text-slate-800 shrink-0 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                      {count} {count === 1 ? 'case' : 'cases'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${
                        count > 0 ? 'bg-gradient-to-r from-slate-800 to-blue-600' : 'bg-slate-200'
                      }`}
                      style={{ width: `${count > 0 ? Math.max(pct, 5) : 0}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Pending Justification Audit Queue (5 columns) */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-bold text-slate-800 text-xs">Pending Justification Queue</h3>
              <span className="bg-rose-100 text-rose-800 text-[9px] font-bold px-2 py-0.5 rounded">Compliance Alert</span>
            </div>
            <p className="text-[10px] text-slate-400 mb-4">Breached tickets blocked from resolution due to missing justification</p>
          </div>

          <div className="flex-1 overflow-y-auto max-h-48 min-h-36 pr-1 divide-y divide-slate-100">
            {pendingCount > 0 ? (
              pendingJustifications.map(inc => (
                <div key={inc.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0 animate-fadeIn">
                  <div>
                    <button 
                      onClick={() => onSelectIncident(inc.id)}
                      className="font-mono font-bold text-blue-600 hover:text-blue-800 hover:underline text-left block"
                    >
                      {inc.number}
                    </button>
                    <p className="text-[11px] text-slate-700 font-semibold line-clamp-1 mt-0.5">
                      {inc.short_description}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 flex items-center">
                      <Users className="w-3 h-3 mr-1" />
                      <span>Assigned to: {inc.assigned_to}</span>
                    </p>
                  </div>
                  
                  {/* CTA link to open this incident */}
                  <button 
                    onClick={() => {
                      onSelectIncident(inc.id);
                      setCurrentTab('workspace');
                    }}
                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-colors group cursor-pointer"
                    title="Open ticket in workspace"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105" />
                  </button>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 py-6 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                <p className="font-bold text-slate-700 text-xs">Queue Clean!</p>
                <p className="text-[10px] mt-0.5 text-slate-400">All breached SLAs are completely justified and compliant.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
