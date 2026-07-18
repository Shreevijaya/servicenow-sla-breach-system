/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { servicenowCodeArtifacts } from '../data/servicenow_code';
import { CodeArtifact } from '../types';
import { 
  Folder, 
  FileCode, 
  Copy, 
  Check, 
  Download, 
  Database, 
  HelpCircle, 
  Terminal,
  FileText
} from 'lucide-react';

export default function ServiceNowStudio() {
  const [selectedArtifactId, setSelectedArtifactId] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const selectedArtifact = servicenowCodeArtifacts[selectedArtifactId] || servicenowCodeArtifacts[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedArtifact.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 1. XML Update Set Generator (Mocking actual ServiceNow payload)
  const handleExportUpdateSet = () => {
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<unload unload_date="2026-07-17T22:00:00Z">
  <sys_update_set action="INSERT_OR_UPDATE">
    <name>SLA Breach Awareness &amp; Justification System</name>
    <sys_id>9c81b5a30e01293abcde8745</sys_id>
    <state>complete</state>
    <description>Academic defense release: Automates SLA monitoring at 75% elapsed percentage, triggers proactive Virtual Agent chats, and implements strict UI/onSubmit submission block gates requiring a minimum of 20-character breach justification.</description>
    <release_date>2026-07-17</release_date>
  </sys_update_set>
  
  <sys_update_xml action="INSERT_OR_UPDATE">
    <name>sys_script_sla_at_risk_detector</name>
    <payload><![CDATA[
      ${servicenowCodeArtifacts[0].code}
    ]]></payload>
  </sys_update_xml>
  
  <sys_update_xml action="INSERT_OR_UPDATE">
    <name>sys_script_sla_breached_handler</name>
    <payload><![CDATA[
      ${servicenowCodeArtifacts[1].code}
    ]]></payload>
  </sys_update_xml>
  
  <sys_update_xml action="INSERT_OR_UPDATE">
    <name>sys_script_justification_validator</name>
    <payload><![CDATA[
      ${servicenowCodeArtifacts[2].code}
    ]]></payload>
  </sys_update_xml>
</unload>`;

    const blob = new Blob([xml], { type: 'text/xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SLA_Breach_Awareness_System_Update_Set.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Group by category for list
  const categories = Array.from(new Set(servicenowCodeArtifacts.map(a => a.category)));

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-slate-900 text-slate-300 overflow-hidden font-sans" id="servicenow-studio-container">
      {/* 1. Left Sidebar: Developer Explorer Tree */}
      <div className="w-full md:w-64 border-r border-slate-800 bg-slate-950 flex flex-col shrink-0 overflow-y-auto select-none">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 sticky top-0 z-10">
          <div className="flex items-center space-x-2">
            <Database className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-bold text-slate-100">Application Files</span>
          </div>
          <span className="text-[9px] bg-slate-800 text-blue-400 px-2 py-0.5 rounded font-mono font-bold">v1.0.0</span>
        </div>

        <div className="p-3">
          <button
            onClick={handleExportUpdateSet}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold py-2 rounded-lg flex items-center justify-center space-x-1.5 transition-all shadow-sm cursor-pointer"
            title="Download full ServiceNow-compliant Update Set XML payload"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Update Set (XML)</span>
          </button>
        </div>

        {/* Tree List */}
        <div className="flex-1 p-2 space-y-4 text-xs">
          {categories.map(cat => (
            <div key={cat} className="space-y-1">
              <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block px-2.5 mb-1.5 flex items-center space-x-1">
                <Folder className="w-3 h-3 text-blue-500/50" />
                <span>{cat}</span>
              </span>
              <ul className="space-y-[2px]">
                {servicenowCodeArtifacts
                  .map((art, idx) => ({ art, idx }))
                  .filter(({ art }) => art.category === cat)
                  .map(({ art, idx }) => {
                    const isSelected = idx === selectedArtifactId;
                    return (
                      <li key={art.path}>
                        <button
                          onClick={() => setSelectedArtifactId(idx)}
                          className={`w-full flex items-center space-x-2 px-3 py-1.5 rounded transition-all text-left ${
                            isSelected 
                              ? 'bg-slate-850 text-white font-bold border-l-2 border-blue-500' 
                              : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                          }`}
                        >
                          <FileCode className="w-3.5 h-3.5 shrink-0 text-blue-500/70" />
                          <span className="text-[11px] font-mono truncate">{art.filename}</span>
                        </button>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Right: Simulated Code Editor with Code & Metadata Metadata */}
      <div className="flex-1 flex flex-col min-w-0" id="studio-code-panel">
        {/* Code Panel Top bar */}
        <div className="h-12 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center space-x-2 text-xs">
            <span className="font-mono text-blue-400 bg-slate-800 px-2 py-0.5 rounded text-[11px]">
              {selectedArtifact.language.toUpperCase()}
            </span>
            <span className="text-slate-600">/</span>
            <span className="font-mono text-slate-300 font-semibold truncate text-[11px]">{selectedArtifact.path}</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="bg-slate-800 hover:bg-slate-750 text-xs text-slate-300 border border-slate-700 rounded px-3 py-1.5 font-bold flex items-center space-x-1 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Code Metadata / Description box */}
        <div className="bg-slate-950/40 border-b border-slate-800 p-4 text-xs select-none">
          <h3 className="font-bold text-slate-100 mb-1 flex items-center space-x-1.5">
            <Terminal className="w-4 h-4 text-blue-500" />
            <span>Developer File Insights</span>
          </h3>
          <p className="text-slate-400 leading-relaxed font-normal">{selectedArtifact.description}</p>
        </div>

        {/* Code viewer with simulated IDE line numbers */}
        <div className="flex-1 overflow-auto p-4 font-mono text-[11px] bg-slate-950 leading-relaxed text-slate-300">
          <table className="w-full border-collapse font-mono">
            <tbody>
              {selectedArtifact.code.split('\n').map((line, index) => (
                <tr key={index} className="hover:bg-slate-900/30">
                  {/* Line numbers column */}
                  <td className="w-10 text-right pr-4 text-slate-600 select-none border-r border-slate-800 align-top font-mono text-[10px]">
                    {index + 1}
                  </td>
                  {/* Code column */}
                  <td className="pl-4 whitespace-pre select-text align-top">
                    {/* Minimal color highlights for comments */}
                    {line.trim().startsWith('//') || line.trim().startsWith('/*') || line.trim().startsWith('*') ? (
                      <span className="text-emerald-500 italic">{line}</span>
                    ) : (
                      line
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
