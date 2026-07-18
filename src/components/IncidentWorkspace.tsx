/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Incident, TaskSLA } from '../types';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Save, 
  Check, 
  HelpCircle, 
  Sparkles, 
  ArrowRight,
  Send,
  RefreshCw,
  Eye
} from 'lucide-react';

interface IncidentWorkspaceProps {
  incidents: Incident[];
  selectedIncidentId: string;
  setSelectedIncidentId: (id: string) => void;
  onUpdateIncident: (updated: Incident) => void;
  onTriggerSimulation: (id: string, action: 'at_risk' | 'breach' | 'reset') => void;
  onLaunchVirtualAgent: (incidentId: string) => void;
}

export default function IncidentWorkspace({
  incidents,
  selectedIncidentId,
  setSelectedIncidentId,
  onUpdateIncident,
  onTriggerSimulation,
  onLaunchVirtualAgent
}: IncidentWorkspaceProps) {
  const [activeFormTab, setActiveFormTab] = useState<'details' | 'compliance' | 'sla'>('details');
  const [justificationText, setJustificationText] = useState<string>('');
  const [breachReason, setBreachReason] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Find currently selected incident
  const incident = incidents.find(inc => inc.id === selectedIncidentId) || incidents[0];

  // Keep state sync when selected incident changes
  React.useEffect(() => {
    if (incident) {
      setJustificationText(incident.u_justification || '');
      setBreachReason(incident.u_breach_reason || '');
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [selectedIncidentId, incident]);

  const handleSave = () => {
    if (!incident) return;
    
    const updated: Incident = {
      ...incident,
      u_justification: justificationText,
      u_breach_reason: breachReason
    };
    onUpdateIncident(updated);
    
    setSuccessMessage("Record saved successfully.");
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleResolve = () => {
    if (!incident) return;

    // SLA Breach Validation Rules
    if (incident.u_sla_status === 'Breached') {
      if (!breachReason) {
        setErrorMessage("SLA Breach System: Breach Reason is mandatory before resolving this incident.");
        return;
      }
      if (!justificationText || justificationText.trim().length < 20) {
        setErrorMessage("SLA Breach System: A detailed justification (minimum 20 characters) is required. Current length: " + (justificationText ? justificationText.trim().length : 0));
        return;
      }
    }

    // Success transition
    const updated: Incident = {
      ...incident,
      state: 'Resolved',
      u_justification: justificationText,
      u_breach_reason: breachReason,
      u_acknowledged: true // Auto-acknowledges upon valid justification
    };
    onUpdateIncident(updated);
    setErrorMessage(null);
    setSuccessMessage("Incident resolved successfully. Database validation checks passed.");
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Helper to format remaining time
  const formatTimeLeft = (seconds: number) => {
    if (seconds <= 0) return 'Breached';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs > 0 ? hrs + 'h ' : ''}${mins}m ${secs}s`;
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-white" id="incident-workspace-container">
      {/* 1. Incident Sidebar List */}
      <div className="w-full md:w-80 border-r border-[#e2e8f0] flex flex-col shrink-0 bg-slate-50 overflow-y-auto">
        <div className="p-3 border-b border-[#e2e8f0] bg-white sticky top-0 z-10 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">Incident Queue ({incidents.length})</span>
          <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-mono">My Group</span>
        </div>
        <div className="divide-y divide-slate-100 flex-1">
          {incidents.map(inc => {
            const isSelected = inc.id === selectedIncidentId;
            const slaPercentage = inc.sla ? Math.min(Math.round(inc.sla.elapsed_percentage), 100) : 0;
            return (
              <button
                key={inc.id}
                onClick={() => setSelectedIncidentId(inc.id)}
                className={`w-full p-4 text-left block hover:bg-slate-100 transition-colors relative ${
                  isSelected ? 'bg-white border-l-4 border-blue-600 shadow-sm' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-xs font-bold text-blue-600 hover:underline">{inc.number}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{inc.sys_created_on.substring(11, 16)}</span>
                </div>
                <h4 className="text-xs font-semibold text-slate-800 line-clamp-1 mb-2">
                  {inc.short_description}
                </h4>

                <div className="flex items-center justify-between">
                  {/* Priority Badge */}
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold tracking-tight ${
                    inc.priority.startsWith('P1') ? 'bg-red-100 text-red-700 border border-red-200' :
                    inc.priority.startsWith('P2') ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                    inc.priority.startsWith('P3') ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                    'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}>
                    {inc.priority.split(' - ')[0]}
                  </span>

                  {/* State badge */}
                  <span className="text-[9px] font-medium text-slate-500 uppercase font-mono">
                    {inc.state}
                  </span>

                  {/* SLA Status Badge */}
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center space-x-1 ${
                    inc.u_sla_status === 'Within SLA' ? 'bg-emerald-100 text-emerald-800' :
                    inc.u_sla_status === 'At Risk' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                    'bg-rose-100 text-rose-800 font-semibold'
                  }`}>
                    {inc.u_sla_status === 'Within SLA' && <CheckCircle2 className="w-2.5 h-2.5 mr-0.5 text-emerald-600" />}
                    {inc.u_sla_status === 'At Risk' && <AlertTriangle className="w-2.5 h-2.5 mr-0.5 text-amber-600" />}
                    {inc.u_sla_status === 'Breached' && <ShieldAlert className="w-2.5 h-2.5 mr-0.5 text-rose-600" />}
                    {inc.u_sla_status}
                  </span>
                </div>

                {/* Real-time SLA progress bar indicator */}
                {inc.sla && inc.state === 'In Progress' && (
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono mb-0.5">
                      <span>SLA Timer:</span>
                      <span className={inc.u_sla_status === 'Breached' ? 'text-red-500 font-bold' : inc.u_sla_status === 'At Risk' ? 'text-amber-500 font-bold' : ''}>
                        {inc.u_sla_status === 'Breached' ? 'Breached!' : formatTimeLeft(inc.sla.time_remaining_seconds)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-1000 ${
                          inc.u_sla_status === 'Breached' ? 'bg-rose-500 w-full' :
                          inc.u_sla_status === 'At Risk' ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${inc.u_sla_status === 'Breached' ? 100 : slaPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Main ServiceNow Form Layout */}
      <div className="flex-1 flex flex-col min-w-0 bg-white" id="service-now-form-layout">
        {/* Form Header Action Bar */}
        <div className="h-12 bg-white border-b border-slate-200 px-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <div className="h-4 w-1 bg-blue-600 rounded-full shrink-0"></div>
            <span className="font-mono text-sm font-bold text-slate-800">{incident.number}</span>
            <span className="h-4 w-[1px] bg-slate-200"></span>
            <span className="text-xs text-slate-500 font-medium">Incident Standard View</span>
          </div>
          
          <div className="flex items-center space-x-2">
            {incident.state !== 'Resolved' && incident.state !== 'Closed' && (
              <>
                <button 
                  onClick={handleSave}
                  className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg px-3.5 py-1.5 text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-sm cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-slate-500" />
                  <span>Save</span>
                </button>
                <button 
                  onClick={handleResolve}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-1.5 text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Resolve</span>
                </button>
              </>
            )}
            {incident.state === 'Resolved' && (
              <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-3 py-1 rounded-full flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Incident Resolved</span>
              </span>
            )}
          </div>
        </div>

        {/* Dynamic Alert Banner area */}
        {errorMessage && (
          <div className="bg-rose-50 border-b border-rose-200 px-4 py-3 text-xs text-rose-700 font-medium flex items-start space-x-2.5 animate-fadeIn">
            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <div>
              <p className="font-bold">Database Transaction Aborted</p>
              <p className="mt-0.5 font-mono">{errorMessage}</p>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-3 text-xs text-emerald-700 font-medium flex items-center space-x-2.5 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Incident Form Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* Form Tabs */}
          <div className="flex border-b border-slate-200 mb-5 text-xs select-none">
            <button
              onClick={() => setActiveFormTab('details')}
              className={`pb-2.5 px-4 font-semibold relative transition-colors ${
                activeFormTab === 'details' ? 'text-blue-600 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Incident Details
              {activeFormTab === 'details' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
            </button>
            <button
              onClick={() => setActiveFormTab('compliance')}
              className={`pb-2.5 px-4 font-semibold relative transition-colors flex items-center space-x-1.5 ${
                activeFormTab === 'compliance' ? 'text-blue-600 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <span>SLA Breach & Justification</span>
              {incident.u_sla_status === 'Breached' && (
                <span className="w-2 h-2 bg-rose-500 rounded-full"></span>
              )}
              {activeFormTab === 'compliance' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
            </button>
            <button
              onClick={() => setActiveFormTab('sla')}
              className={`pb-2.5 px-4 font-semibold relative transition-colors ${
                activeFormTab === 'sla' ? 'text-blue-600 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Task SLA Timeline
              {activeFormTab === 'sla' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
            </button>
          </div>

          {/* Form Tab Panels */}
          {activeFormTab === 'details' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              {/* Row 1 */}
              <div>
                <label className="block font-bold text-slate-600 mb-1">Number</label>
                <input 
                  type="text" 
                  value={incident.number} 
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 outline-none text-slate-500 font-mono"
                  readOnly 
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Created On</label>
                <input 
                  type="text" 
                  value={incident.sys_created_on} 
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 outline-none text-slate-500 font-mono"
                  readOnly 
                />
              </div>

              {/* Row 2 */}
              <div>
                <label className="block font-bold text-slate-600 mb-1">Priority</label>
                <input 
                  type="text" 
                  value={incident.priority} 
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 outline-none text-slate-600 font-semibold"
                  readOnly 
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">State</label>
                <select 
                  value={incident.state}
                  onChange={(e) => onUpdateIncident({ ...incident, state: e.target.value as any })}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              {/* Row 3 */}
              <div>
                <label className="block font-bold text-slate-600 mb-1">Assignment Category</label>
                <input 
                  type="text" 
                  value={incident.category} 
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 outline-none text-slate-600"
                  readOnly 
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Assigned To</label>
                <input 
                  type="text" 
                  value={incident.assigned_to} 
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 outline-none text-slate-600"
                  readOnly 
                />
              </div>

              {/* Row 4 */}
              <div>
                <label className="block font-bold text-slate-600 mb-1">SLA Dynamic Risk Level</label>
                <span className={`inline-flex items-center px-3 py-1 rounded border text-xs font-semibold ${
                  incident.u_risk_level === 'Critical' ? 'bg-red-50 text-red-700 border-red-200' :
                  incident.u_risk_level === 'High' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                  'bg-blue-50 text-blue-700 border-blue-200'
                }`}>
                  {incident.u_risk_level}
                </span>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Expected Resolution Time (SLA Planned End)</label>
                <input 
                  type="text" 
                  value={incident.u_expected_resolution_time} 
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 outline-none text-slate-500 font-mono"
                  readOnly 
                />
              </div>

              {/* Descriptions */}
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-600 mb-1">Short Description</label>
                <input 
                  type="text" 
                  value={incident.short_description} 
                  onChange={(e) => onUpdateIncident({ ...incident, short_description: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" 
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-600 mb-1">Description</label>
                <textarea 
                  rows={3}
                  value={incident.description} 
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-1.5 outline-none text-slate-500"
                  readOnly
                />
              </div>
            </div>
          )}

          {activeFormTab === 'compliance' && (
            <div className="space-y-5 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 shadow-sm">
                <h4 className="font-bold text-slate-850 mb-2 flex items-center space-x-1.5">
                  <ShieldAlert className="w-4 h-4 text-blue-600" />
                  <span>SLA Audit Status Controls</span>
                </h4>
                <p className="text-slate-500 leading-relaxed mb-3">
                  This segment manages compliance audits when incident SLAs fail to meet targets. If SLA Status is <b className="text-red-600 font-mono">Breached</b>, both Breach Reason and Justification are strictly enforced via ServiceNow client scripts and UI policies.
                </p>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-400">SLA Status:</span>
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      incident.u_sla_status === 'Within SLA' ? 'bg-emerald-100 text-emerald-800' :
                      incident.u_sla_status === 'At Risk' ? 'bg-amber-100 text-amber-800' :
                      'bg-rose-100 text-rose-800'
                    }`}>
                      {incident.u_sla_status}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-400">Notification Sent:</span>
                    <span className={`px-2 py-0.5 rounded font-bold ${incident.u_notification_sent ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                      {incident.u_notification_sent ? 'Sent' : 'No'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-400">Acknowledged:</span>
                    <span className={`px-2 py-0.5 rounded font-bold flex items-center space-x-1 ${incident.u_acknowledged ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {incident.u_acknowledged ? <Check className="w-3 h-3 mr-0.5" /> : null}
                      <span>{incident.u_acknowledged ? 'True' : 'False'}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Core compliance fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block font-bold text-slate-600 mb-1 flex items-center space-x-1">
                    <span>Breach Reason Choice List</span>
                    {incident.u_sla_status === 'Breached' && <span className="text-red-500 font-bold">*</span>}
                  </label>
                  <select 
                    value={breachReason}
                    onChange={(e) => setBreachReason(e.target.value)}
                    disabled={incident.state === 'Resolved' || incident.state === 'Closed'}
                    className={`w-full bg-white border rounded-lg px-3 py-1.5 text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 ${
                      incident.u_sla_status === 'Breached' && !breachReason ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                    }`}
                  >
                    <option value="">-- None Selected --</option>
                    <option value="Technical Complexity / Unexpected Obstacles">Technical Complexity / Unexpected Obstacles</option>
                    <option value="Awaiting Vendor Support (3rd Party)">Awaiting Vendor Support (3rd Party)</option>
                    <option value="Awaiting Customer Response / Feedback">Awaiting Customer Response / Feedback</option>
                    <option value="Staffing Shortage / High Queue Volume">Staffing Shortage / High Queue Volume</option>
                    <option value="Incorrect Initial Assignment Group">Incorrect Initial Assignment Group</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block font-bold text-slate-600 mb-1 flex items-center justify-between">
                    <span className="flex items-center space-x-1">
                      <span>Written Breach Justification Statement</span>
                      {incident.u_sla_status === 'Breached' && <span className="text-red-500 font-bold">*</span>}
                    </span>
                    <span className={`font-mono text-[10px] ${justificationText.trim().length >= 20 ? 'text-green-600' : 'text-slate-400'}`}>
                      {justificationText.trim().length} / 1000 chars (Min: 20)
                    </span>
                  </label>
                  <textarea 
                    rows={4}
                    value={justificationText}
                    onChange={(e) => setJustificationText(e.target.value)}
                    disabled={incident.state === 'Resolved' || incident.state === 'Closed'}
                    placeholder={incident.u_sla_status === 'Breached' ? "Please explain why the SLA breached, what mitigation actions are taken, and concrete steps to prevent recurring issues..." : "Justification is not required when SLA is healthy."}
                    className={`w-full bg-white border rounded-lg px-3 py-1.5 outline-none text-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 ${
                      incident.u_sla_status === 'Breached' && justificationText.trim().length < 20 ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                    }`}
                  />
                  {incident.u_sla_status === 'Breached' && justificationText.trim().length < 20 && (
                    <p className="text-[10px] text-rose-600 font-medium mt-1">
                      ⚠️ Justification must be at least 20 characters before incident resolution is permitted.
                    </p>
                  )}
                </div>
              </div>

              {/* Dynamic Action helper: Virtual Agent Launch shortcut */}
              {incident.u_sla_status !== 'Within SLA' && !incident.u_acknowledged && (
                <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-4.5 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0 text-xs shadow-sm">
                  <div className="flex items-start space-x-3">
                    <div className="p-2 rounded bg-blue-100 text-blue-600 shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-blue-900">Virtual Agent Conversation Pending</p>
                      <p className="text-blue-700 text-[11px] mt-0.5">
                        Instead of manually typing form fields, resolve SLA warnings quickly via the Virtual Agent chatbot.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => onLaunchVirtualAgent(incident.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-bold flex items-center space-x-1.5 transition-colors shadow-sm cursor-pointer"
                  >
                    <span>Launch Virtual Agent</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {activeFormTab === 'sla' && (
            <div className="space-y-5 text-xs text-slate-600">
              {incident.sla ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50/70 border border-slate-200 rounded-lg p-3">
                      <p className="font-bold text-slate-500">SLA Definition Name</p>
                      <p className="text-sm font-semibold text-slate-800 mt-1">{incident.sla.sla_definition}</p>
                    </div>
                    <div className="bg-slate-50/70 border border-slate-200 rounded-lg p-3">
                      <p className="font-bold text-slate-500">SLA Clock Status</p>
                      <p className="text-sm font-semibold mt-1 flex items-center space-x-1.5">
                        <Clock className={`w-4 h-4 ${incident.u_sla_status === 'Breached' ? 'text-red-500' : 'text-emerald-500'}`} />
                        <span className={incident.u_sla_status === 'Breached' ? 'text-red-600 font-bold' : 'text-emerald-600'}>
                          {incident.u_sla_status === 'Breached' ? 'Breached (0s remaining)' : formatTimeLeft(incident.sla.time_remaining_seconds) + ' remaining'}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Visual gauge bar */}
                  <div>
                    <h4 className="font-bold text-slate-700 mb-2">Business Time Elapsed Percentage</h4>
                    <div className="w-full bg-slate-50/40 rounded-xl border border-slate-200 p-4.5 relative">
                      <div className="flex justify-between text-[11px] text-slate-500 font-semibold mb-2">
                        <span>0% Elapsed</span>
                        <span className="text-amber-500">75% At Risk</span>
                        <span className="text-red-500">100% Breach Line</span>
                      </div>
                      <div className="w-full bg-slate-200 h-6 rounded-full overflow-hidden relative">
                        <div 
                          className={`h-full transition-all duration-1000 flex items-center justify-end pr-3 ${
                            incident.u_sla_status === 'Breached' ? 'bg-red-500 w-full' :
                            incident.u_sla_status === 'At Risk' ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${incident.u_sla_status === 'Breached' ? 100 : Math.min(incident.sla.elapsed_percentage, 100)}%` }}
                        >
                          <span className="text-white font-mono font-bold text-[10px]">
                            {incident.u_sla_status === 'Breached' ? '100%+' : Math.round(incident.sla.elapsed_percentage) + '%'}
                          </span>
                        </div>
                        {/* 75% tick marker */}
                        <div className="absolute top-0 bottom-0 left-[75%] w-0.5 bg-white/40"></div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-2">
                    <h4 className="font-bold text-slate-700">Detailed SLA Database Metrics (sys_id: {incident.sla.sys_id})</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[11px] font-mono">
                      <div>
                        <p className="text-slate-400">Stage</p>
                        <p className="font-bold text-slate-700 uppercase mt-0.5">{incident.sla.stage}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Original SLA Duration</p>
                        <p className="font-bold text-slate-700 mt-0.5">
                          {Math.round(incident.sla.original_duration_seconds / 3600)} Hours
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Business Start Time</p>
                        <p className="font-bold text-slate-700 mt-0.5">{incident.sla.start_time}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Expected Breach Time</p>
                        <p className="font-bold text-slate-700 mt-0.5">{incident.u_expected_resolution_time}</p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-slate-400 font-medium italic text-center py-6">No SLA monitoring is associated with this incident priority.</p>
              )}
            </div>
          )}
        </div>

        {/* 3. SIMULATION CONTROL PANEL (Sticky Footer Widget) */}
        <div className="bg-white border-t border-slate-200 p-4 shrink-0" id="sla-simulation-panel">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0 text-xs">
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 rounded-full bg-blue-50 text-blue-600 animate-pulse">
                <RefreshCw className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-slate-800">ServiceNow SLA Life-Cycle Simulator</p>
                <p className="text-slate-500 text-[11px] leading-tight mt-0.5">
                  Artificially manipulate the Task SLA clock below to inspect event-driven behaviors.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onTriggerSimulation(incident.id, 'at_risk')}
                disabled={incident.state === 'Resolved' || incident.state === 'Closed'}
                className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 shadow-sm transition-all text-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                title="SLA reaches 75% elapsed time, triggers 'At Risk' state"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Trigger 75% Warning</span>
              </button>
              <button
                onClick={() => onTriggerSimulation(incident.id, 'breach')}
                disabled={incident.state === 'Resolved' || incident.state === 'Closed'}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 shadow-sm transition-all text-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                title="SLA reaches 100% elapsed time, triggers 'Breach' state"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Trigger 100% Breach</span>
              </button>
              <button
                onClick={() => onTriggerSimulation(incident.id, 'reset')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-all text-xs cursor-pointer"
                title="Resets SLA clock and incident compliance state"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                <span>Reset SLA</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
