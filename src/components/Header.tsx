/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Bell, Search, ShieldCheck, User, Clock, Settings, HelpCircle } from 'lucide-react';

export default function Header() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-slate-200 text-slate-800 flex items-center justify-between px-6 select-none shrink-0" id="sn-header">
      {/* Left section: ServiceNow Logo & App Name */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-8 h-8 rounded bg-blue-600 text-white font-black tracking-tighter text-sm shadow-sm font-mono">
          sn
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-bold tracking-tight text-sm text-slate-900">service<span className="text-blue-600">now</span></span>
            <span className="h-3 w-[1px] bg-slate-200"></span>
            <span className="text-xs text-slate-600 font-bold tracking-wide uppercase">SLA Breach Portal</span>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider leading-none mt-0.5">Utah Release • Academic Prototype</p>
        </div>
      </div>

      {/* Middle section: Global Search Bar */}
      <div className="hidden md:flex items-center bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 w-96 transition-all focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
        <Search className="w-4 h-4 text-slate-400 mr-2" />
        <input 
          type="text" 
          placeholder="Search incidents, catalog items, documentation..." 
          className="bg-transparent text-xs text-slate-700 placeholder-slate-400 outline-none w-full font-medium"
          disabled
        />
      </div>

      {/* Right section: System Status, Time, Notifications, Profile */}
      <div className="flex items-center space-x-4 text-xs">
        {/* System Time clock */}
        <div className="hidden lg:flex items-center space-x-1.5 text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
          <Clock className="w-3.5 h-3.5 text-blue-600" />
          <span className="font-mono text-[11px] font-medium select-all">{time}</span>
        </div>

        {/* Developer Sandbox Shield */}
        <div className="flex items-center space-x-1 text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span className="font-semibold text-[11px] hidden sm:inline">PDI Sandbox Connected</span>
        </div>

        {/* Notifications and Settings */}
        <button className="text-slate-400 hover:text-blue-600 p-1 relative transition-colors" title="Notifications">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping"></span>
        </button>

        <button className="text-slate-400 hover:text-blue-600 p-1 transition-colors" title="Platform Settings">
          <Settings className="w-4 h-4" />
        </button>

        {/* User Account Profiler */}
        <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-xs text-white uppercase shadow-sm">
            BS
          </div>
          <div className="hidden sm:block text-left leading-tight">
            <p className="font-bold text-slate-800 text-[11px]">Bandari Shreevijaya</p>
            <p className="text-[10px] text-slate-400 font-semibold">ITIL Specialist (SmartBridge)</p>
          </div>
        </div>
      </div>
    </header>
  );
}
