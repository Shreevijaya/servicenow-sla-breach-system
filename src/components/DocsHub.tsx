/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { academicDocuments } from '../data/documents';
import { AcademicDoc } from '../types';
import { 
  BookOpen, 
  Search, 
  Copy, 
  Check, 
  Bookmark, 
  HelpCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

export default function DocsHub() {
  const [selectedDocId, setSelectedDocId] = useState<string>('readme');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const selectedDoc = academicDocuments.find(d => d.id === selectedDocId) || academicDocuments[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedDoc.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Filtered documents based on search query matching title or content
  const filteredDocs = academicDocuments.filter(doc => {
    const query = searchQuery.toLowerCase();
    return doc.title.toLowerCase().includes(query) || doc.content.toLowerCase().includes(query);
  });

  // Custom simple Markdown-to-HTML formatter
  const renderMarkdown = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // 1. Headers (###)
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="text-sm font-bold text-slate-800 mt-4 mb-2">{line.substring(4)}</h4>;
      }
      // 2. Headers (##)
      if (line.startsWith('## ')) {
        return <h3 key={idx} className="text-base font-bold text-slate-800 border-b border-slate-200 pb-1.5 mt-6 mb-3 flex items-center space-x-1.5">
          <Bookmark className="w-4 h-4 text-blue-600 shrink-0" />
          <span>{line.substring(3)}</span>
        </h3>;
      }
      // 3. Headers (#)
      if (line.startsWith('# ')) {
        return <h2 key={idx} className="text-lg font-extrabold text-slate-800 pb-2 mt-2 mb-4 text-[18px]">{line.substring(2)}</h2>;
      }
      // 4. Bullet lists
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        const textVal = line.trim().substring(2);
        // Render simple bolding in bullets
        return (
          <ul key={idx} className="list-disc pl-6 space-y-1 my-1.5 text-xs text-slate-600 leading-relaxed">
            <li>{parseInlineFormatting(textVal)}</li>
          </ul>
        );
      }
      // 5. Block Code lines starting with ```
      if (line.trim().startsWith('```')) {
        return null; // Ignore opening/closing code ticks to prevent rendering raw chars
      }
      // 6. Tables row processing
      if (line.trim().startsWith('|')) {
        // Skip separator line | :--- | :--- |
        if (line.includes('---')) return null;
        
        const cells = line.split('|').map(c => c.trim()).filter(c => c !== '');
        const isHeader = idx < text.indexOf('|') + 30; // Approximation check for first line table headers
        
        return (
          <div key={idx} className={`grid grid-cols-4 gap-2 border-b border-slate-100 py-2.5 text-[11px] font-medium text-slate-600 ${isHeader ? 'bg-slate-50 font-bold border-t border-slate-200' : ''}`}>
            {cells.map((cell, cIdx) => (
              <span key={cIdx} className="truncate px-2">{cell}</span>
            ))}
          </div>
        );
      }
      // Default blank line
      if (!line.trim()) return <div key={idx} className="h-2"></div>;

      // Regular paragraph
      return <p key={idx} className="text-xs text-slate-600 leading-relaxed my-2">{parseInlineFormatting(line)}</p>;
    });
  };

  // Helper to parse double asterisks ** for bold text inline
  const parseInlineFormatting = (text: string) => {
    const parts = text.split('**');
    if (parts.length <= 1) return text;
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-bold text-slate-800 font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">{part}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#f8fafc] overflow-hidden" id="docs-hub-container">
      {/* 1. Left Sidebar: Document Search & Selector List */}
      <div className="w-full md:w-64 border-r border-slate-200 bg-white flex flex-col shrink-0 overflow-y-auto select-none">
        <div className="p-4 border-b border-slate-200 bg-white sticky top-0 z-10 space-y-3">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-slate-700">Project Thesis Files</span>
          </div>

          {/* Search Box */}
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5">
            <Search className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents..."
              className="bg-transparent text-xs text-slate-700 placeholder-slate-400 outline-none w-full"
            />
          </div>
        </div>

        {/* Filtered Document selector list */}
        <div className="flex-1 p-2 space-y-1">
          {filteredDocs.length > 0 ? (
            filteredDocs.map(doc => {
              const isSelected = doc.id === selectedDocId;
              return (
                <button
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full flex flex-col p-3 rounded-md transition-all text-left group ${
                    isSelected 
                      ? 'bg-blue-50/70 text-blue-700 font-bold border-l-4 border-blue-600' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="text-xs font-bold">{doc.title}</span>
                  <span className="text-[10px] text-slate-400 mt-1 line-clamp-1 group-hover:text-slate-500 leading-normal font-normal">
                    {doc.description}
                  </span>
                </button>
              );
            })
          ) : (
            <div className="text-center py-8 text-slate-400 italic text-xs">No matching documents found</div>
          )}
        </div>
      </div>

      {/* 2. Right Pane: Document Viewer */}
      <div className="flex-1 flex flex-col min-w-0 bg-white" id="docs-viewport">
        {/* Document view action bar */}
        <div className="h-12 bg-white border-b border-slate-200 px-5 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-400">Viewing Doc:</span>
            <span className="font-bold text-slate-800">{selectedDoc.title}</span>
            <span className="h-3 w-[1px] bg-slate-200 mx-1"></span>
            <span className="text-[10px] bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-bold uppercase">{selectedDoc.category}</span>
          </div>

          <button
            onClick={handleCopy}
            className="bg-slate-50 hover:bg-slate-100 text-xs text-slate-600 border border-slate-200 rounded px-3 py-1.5 font-bold flex items-center space-x-1 transition-all cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-600">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Raw Text</span>
              </>
            )}
          </button>
        </div>

        {/* Dynamic formatted content display */}
        <div className="flex-1 overflow-y-auto px-6 py-6 max-w-4xl mx-auto w-full">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 select-none flex items-start space-x-3 text-xs shadow-sm">
            <div className="p-2 rounded bg-blue-50 text-blue-600 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-slate-700">Academic Thesis Context</p>
              <p className="text-slate-500 text-[11px] leading-relaxed mt-0.5">
                {selectedDoc.description} These files represent the primary architectural outputs submitted to the university grading committee for evaluation.
              </p>
            </div>
          </div>

          <div className="prose prose-slate max-w-none">
            {renderMarkdown(selectedDoc.content)}
          </div>
        </div>
      </div>
    </div>
  );
}
