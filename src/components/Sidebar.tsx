/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  FileText, 
  MessageSquare, 
  LayoutDashboard, 
  Code, 
  BookOpen, 
  ListTodo, 
  ShieldAlert, 
  LineChart 
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  badgeCounts: {
    atRisk: number;
    breached: number;
    pendingJustifications: number;
  };
}

export default function Sidebar({ currentTab, setCurrentTab, badgeCounts }: SidebarProps) {
  const navItems = [
    {
      id: 'workspace',
      label: 'Incident Workspace',
      icon: ListTodo,
      category: 'OPERATIONAL',
      description: 'Active ticket queue'
    },
    {
      id: 'agent',
      label: 'Virtual Agent Chat',
      icon: MessageSquare,
      category: 'OPERATIONAL',
      description: 'Conversational assistant',
      badge: badgeCounts.atRisk + badgeCounts.breached > 0 ? badgeCounts.atRisk + badgeCounts.breached : undefined,
      badgeColor: badgeCounts.breached > 0 ? 'bg-red-500' : 'bg-amber-500'
    },
    {
      id: 'dashboard',
      label: 'Executive Dashboard',
      icon: LayoutDashboard,
      category: 'ANALYTICS',
      description: 'SLA breach dashboards',
      badge: badgeCounts.pendingJustifications > 0 ? badgeCounts.pendingJustifications : undefined,
      badgeColor: 'bg-indigo-500'
    },
    {
      id: 'studio',
      label: 'ServiceNow Studio',
      icon: Code,
      category: 'DEVELOPMENT',
      description: 'Script & configuration files'
    },
    {
      id: 'docs',
      label: 'Academic Docs Hub',
      icon: BookOpen,
      category: 'ACADEMIC',
      description: 'Project defense papers'
    }
  ];

  // Group items by category
  const categories = Array.from(new Set(navItems.map(item => item.category)));

  return (
    <nav className="w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col justify-between shrink-0 h-full select-none font-sans" id="sn-sidebar">
      {/* Upper Navigation Menu */}
      <div className="py-4 overflow-y-auto flex-1">
        <div className="px-5 mb-4">
          <p className="text-[10px] font-bold text-blue-400 tracking-widest uppercase">Application Navigator</p>
          <div className="mt-1 h-[2px] w-12 bg-blue-600 rounded"></div>
        </div>

        {categories.map(category => (
          <div key={category} className="mb-5">
            <span className="px-5 text-[10px] font-bold text-slate-500 tracking-wider uppercase block mb-1">
              {category}
            </span>
            <ul className="space-y-[2px] px-2.5">
              {navItems
                .filter(item => item.category === category)
                .map(item => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => setCurrentTab(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all text-left relative group ${
                          isActive
                            ? 'bg-slate-800 text-white font-semibold shadow-sm'
                            : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${
                            isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-400'
                          }`} />
                          <div>
                            <p className="text-xs tracking-tight">{item.label}</p>
                            <p className={`text-[9px] font-normal leading-none mt-[3px] ${
                              isActive ? 'text-slate-400' : 'text-slate-500 group-hover:text-slate-400'
                            }`}>{item.description}</p>
                          </div>
                        </div>

                        {/* Badges indicating dynamic count alerts */}
                        {item.badge !== undefined && (
                          <span className={`text-[9px] text-white px-1.5 py-0.5 rounded-full font-bold min-w-[16px] text-center ${item.badgeColor} animate-pulse`}>
                            {item.badge}
                          </span>
                        )}

                        {/* Active Left Accent bar */}
                        {isActive && (
                          <div className="absolute left-0 top-2 bottom-2 w-1 bg-blue-500 rounded-r"></div>
                        )}
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>

      {/* Footer Branding Area */}
      <div className="p-5 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Workspace v1.0</span>
        </div>
        <p className="text-[9px] text-slate-500 mt-1 leading-normal font-semibold uppercase">SLA Breach Awareness & Justification</p>
      </div>
    </nav>
  );
}
