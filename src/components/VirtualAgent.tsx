/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Incident, Message } from '../types';
import { 
  MessageSquare, 
  Send, 
  User, 
  Bot, 
  CornerDownRight, 
  Sparkles, 
  HelpCircle,
  RefreshCw,
  CheckCircle2,
  FileText
} from 'lucide-react';

interface VirtualAgentProps {
  incidents: Incident[];
  onUpdateIncident: (updated: Incident) => void;
  preSelectedIncidentId: string | null;
  setPreSelectedIncidentId: (id: string | null) => void;
}

export default function VirtualAgent({
  incidents,
  onUpdateIncident,
  preSelectedIncidentId,
  setPreSelectedIncidentId
}: VirtualAgentProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [currentNode, setCurrentNode] = useState<string>('greet');
  const [activeIncidentId, setActiveIncidentId] = useState<string | null>(null);
  const [tempBreachReason, setTempBreachReason] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Handle auto-trigger if redirected from Incident Workspace
  useEffect(() => {
    if (preSelectedIncidentId) {
      resetChat();
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const inc = incidents.find(i => i.id === preSelectedIncidentId);
        if (inc) {
          setActiveIncidentId(preSelectedIncidentId);
          setMessages([
            {
              id: 'init-g',
              sender: 'system',
              text: "Virtual Agent conversation initiated with focus context on " + inc.number,
              timestamp: new Date().toLocaleTimeString(),
              type: 'text'
            },
            {
              id: 'init-bot',
              sender: 'agent',
              text: `Hello! I am your SLA Compliance Assistant. I see that Incident ${inc.number} ("${inc.short_description}") has an active SLA alert. Let me assist you with that.`,
              timestamp: new Date().toLocaleTimeString(),
              type: 'text'
            }
          ]);
          
          // Determine path depending on SLA Status
          if (inc.u_sla_status === 'At Risk') {
            triggerAtRiskPath(inc);
          } else if (inc.u_sla_status === 'Breached') {
            triggerBreachedPath(inc);
          } else {
            // Within SLA
            addBotMessage(`The SLA for ${inc.number} is currently healthy and within targets. No compliance justification is necessary at this moment.`);
            setCurrentNode('complete');
          }
        }
        setPreSelectedIncidentId(null); // Clear context once processed
      }, 800);
    } else if (messages.length === 0) {
      initiateDefaultFlow();
    }
  }, [preSelectedIncidentId]);

  const initiateDefaultFlow = () => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages([
        {
          id: 'def-1',
          sender: 'agent',
          text: "Hello! I am your IT Service Management Virtual Assistant. I monitor active SLAs nearing breach thresholds.",
          timestamp: new Date().toLocaleTimeString(),
          type: 'text'
        },
        {
          id: 'def-2',
          sender: 'agent',
          text: "Let me check if you have any incidents that require urgent SLA attention...",
          timestamp: new Date().toLocaleTimeString(),
          type: 'text'
        }
      ]);

      // Find active warning/breached incidents assigned to Bandari Shreevijaya
      const alerts = incidents.filter(i => i.u_sla_status !== 'Within SLA' && !i.u_acknowledged);

      setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          if (alerts.length === 0) {
            addBotMessage("Great news! You currently do not have any unacknowledged 'At Risk' or 'Breached' incidents assigned to you.");
            setCurrentNode('complete');
          } else {
            const options = alerts.map(a => `${a.number} - ${a.u_sla_status}`);
            setMessages(prev => [
              ...prev,
              {
                id: 'def-prompt',
                sender: 'agent',
                text: "Please select an incident with active SLA alerts to address:",
                timestamp: new Date().toLocaleTimeString(),
                options: options,
                type: 'option_select'
              }
            ]);
            setCurrentNode('select_incident');
          }
        }, 1000);
      }, 800);
    }, 500);
  };

  const triggerAtRiskPath = (inc: Incident) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: 'card-' + inc.id,
          sender: 'agent',
          text: `SLA WARNING SUMMARY:\n• Incident: ${inc.number}\n• Priority: ${inc.priority}\n• Time Remaining: Less than 30 minutes!`,
          timestamp: new Date().toLocaleTimeString(),
          type: 'incident_card'
        },
        {
          id: 'ack-prompt',
          sender: 'agent',
          text: "Do you acknowledge this SLA warning and confirm that you are actively troubleshooting this incident?",
          timestamp: new Date().toLocaleTimeString(),
          options: ["Yes, I Acknowledge", "No"],
          type: 'option_select'
        }
      ]);
      setCurrentNode('at_risk_ack');
    }, 1000);
  };

  const triggerBreachedPath = (inc: Incident) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: 'card-' + inc.id,
          sender: 'agent',
          text: `🚨 SLA BREACH AUDIT EVENT:\nIncident ${inc.number} has breached its SLA commitment. In compliance with organizational directives, a mandatory justification is required before resolution.`,
          timestamp: new Date().toLocaleTimeString(),
          type: 'incident_card'
        },
        {
          id: 'reason-prompt',
          sender: 'agent',
          text: "Please select the primary reason for this breach from the choice list below:",
          timestamp: new Date().toLocaleTimeString(),
          options: [
            "Technical Complexity / Unexpected Obstacles",
            "Awaiting Vendor Support (3rd Party)",
            "Awaiting Customer Response / Feedback",
            "Staffing Shortage / High Queue Volume",
            "Incorrect Initial Assignment Group"
          ],
          type: 'option_select'
        }
      ]);
      setCurrentNode('breached_reason_select');
    }, 1000);
  };

  const handleOptionSelect = (option: string) => {
    // 1. Log the user's selected choice in message bubble
    addUserMessage(option);

    if (currentNode === 'select_incident') {
      const incNumber = option.split(' - ')[0];
      const inc = incidents.find(i => i.number === incNumber);
      if (inc) {
        setActiveIncidentId(inc.id);
        if (inc.u_sla_status === 'At Risk') {
          triggerAtRiskPath(inc);
        } else if (inc.u_sla_status === 'Breached') {
          triggerBreachedPath(inc);
        }
      }
    } else if (currentNode === 'at_risk_ack') {
      const inc = incidents.find(i => i.id === activeIncidentId);
      if (inc) {
        if (option === 'Yes, I Acknowledge') {
          const updated: Incident = {
            ...inc,
            u_acknowledged: true
          };
          onUpdateIncident(updated);
          setIsTyping(true);
          setTimeout(() => {
            setIsTyping(false);
            addBotMessage("Thank you! Your acknowledgement has been successfully written back to the incident's metadata. A work note was logged in the audit stream.");
            addBotMessage("Please continue working to resolve the issue as soon as possible. Have a great day!");
            setCurrentNode('complete');
          }, 1000);
        } else {
          setIsTyping(true);
          setTimeout(() => {
            setIsTyping(false);
            addBotMessage("Warning unacknowledged. The incident SLA remains flagged as At Risk. Management alerts are active.");
            setCurrentNode('complete');
          }, 1000);
        }
      }
    } else if (currentNode === 'breached_reason_select') {
      setTempBreachReason(option);
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        addBotMessage("Understood: " + option);
        setMessages(prev => [
          ...prev,
          {
            id: 'justification-text-prompt',
            sender: 'agent',
            text: "Now, please enter a detailed text justification (minimum 20 characters). Describe why the SLA elapsed, the actions you are taking, and the resolution plan:",
            timestamp: new Date().toLocaleTimeString(),
            type: 'input_required'
          }
        ]);
        setCurrentNode('breached_justification_input');
      }, 1000);
    }
  };

  const handleSendText = () => {
    if (!inputText.trim()) return;
    const text = inputText.trim();
    addUserMessage(text);
    setInputText('');

    if (currentNode === 'breached_justification_input') {
      if (text.length < 20) {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          addBotMessage(`⚠️ Submission Rejected: Your justification is too short (${text.length} chars). To ensure compliance with ServiceNow SLA audits, please provide at least 20 characters detailing the root cause.`);
        }, 1000);
      } else {
        const inc = incidents.find(i => i.id === activeIncidentId);
        if (inc) {
          const updated: Incident = {
            ...inc,
            u_breach_reason: tempBreachReason,
            u_justification: text,
            u_acknowledged: true // Handled justification
          };
          onUpdateIncident(updated);
          setIsTyping(true);
          setTimeout(() => {
            setIsTyping(false);
            addBotMessage("✅ Justification Accepted & Parsed!");
            addBotMessage(`Perfect. I have updated ${inc.number} with the following details:\n• Breach Reason: ${tempBreachReason}\n• Justification: "${text}"\n• Compliance Status: Acknowledged & Validated`);
            addBotMessage("The incident record is now unlocked and ready to be resolved or closed inside your workspace. Thank you for your cooperation!");
            setCurrentNode('complete');
          }, 1200);
        }
      }
    } else {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        addBotMessage("I am currently in standard standby mode. If you need assistance with an incident SLA, please reset this dialogue.");
      }, 800);
    }
  };

  const addBotMessage = (text: string) => {
    setMessages(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        sender: 'agent',
        text: text,
        timestamp: new Date().toLocaleTimeString(),
        type: 'text'
      }
    ]);
  };

  const addUserMessage = (text: string) => {
    setMessages(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        sender: 'user',
        text: text,
        timestamp: new Date().toLocaleTimeString(),
        type: 'text'
      }
    ]);
  };

  const resetChat = () => {
    setMessages([]);
    setCurrentNode('greet');
    setActiveIncidentId(null);
    setTempBreachReason('');
    initiateDefaultFlow();
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#f8fafc] overflow-hidden" id="virtual-agent-container">
      {/* Left pane: Active Bot Details and FAQ */}
      <div className="w-full md:w-64 border-r border-[#e2e8f0] bg-white p-4 shrink-0 flex flex-col justify-between">
        <div>
          <div className="flex items-center space-x-2.5 mb-4">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800 leading-none">Virtual Agent</h3>
              <span className="text-[10px] text-emerald-600 font-semibold flex items-center space-x-1 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span>Active Core Bot</span>
              </span>
            </div>
          </div>
          
          <div className="space-y-3 text-xs text-slate-500">
            <p className="leading-relaxed text-[11px]">
              This AI agent uses structured topics designed with the <b>ServiceNow Conversational Designer</b>.
            </p>
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg">
              <span className="font-bold text-slate-700 block mb-1">Triggering Node</span>
              <p className="text-[10px] font-mono leading-relaxed bg-white border p-1.5 rounded-md border-slate-200">
                Topic ID: {currentNode === 'select_incident' ? 'node_prompt_incident' : 
                          currentNode === 'at_risk_ack' ? 'node_at_risk_acknowledge' : 
                          currentNode === 'breached_reason_select' ? 'node_breached_reason_select' :
                          currentNode === 'breached_justification_input' ? 'node_breached_justification_input' : 'standby_state'}
              </p>
            </div>
            
            <div className="text-[11px] leading-relaxed">
              <span className="font-bold text-slate-700 block mb-1">Integrations Activated:</span>
              <ul className="list-disc pl-4 space-y-1">
                <li>task_sla.percentage tracker</li>
                <li>incident.u_sla_status updates</li>
                <li>Email Template notifications</li>
              </ul>
            </div>
          </div>
        </div>

        <button 
          onClick={resetChat}
          className="w-full mt-4 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg py-1.5 text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
          <span>Restart Topic Flow</span>
        </button>
      </div>

      {/* Right pane: Interactive Chat Window */}
      <div className="flex-1 flex flex-col bg-slate-50 h-full overflow-hidden">
        {/* Chat window top header */}
        <div className="h-12 bg-white border-b border-slate-200 px-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-bold text-slate-700">Chat Session: SLA Compliance Dialogue</span>
          </div>
          <span className="text-[10px] bg-blue-600 text-white px-2.5 py-0.5 rounded font-mono uppercase tracking-wide font-semibold">ITIL Scope</span>
        </div>

        {/* Chat Message History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map(msg => {
            const isBot = msg.sender === 'agent';
            const isSystem = msg.sender === 'system';
            
            if (isSystem) {
              return (
                <div key={msg.id} className="flex justify-center my-1.5 animate-fadeIn">
                  <span className="text-[10px] bg-slate-200/80 text-slate-500 font-mono px-3 py-1 rounded-full border border-slate-300/40">
                    ⚙️ {msg.text}
                  </span>
                </div>
              );
            }

            return (
              <div 
                key={msg.id} 
                className={`flex items-start space-x-2.5 max-w-[85%] md:max-w-[75%] animate-fadeIn ${
                  isBot ? '' : 'ml-auto flex-row-reverse space-x-reverse'
                }`}
              >
                {/* Avatar Icon */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                  isBot ? 'bg-blue-600 text-white border-blue-700' : 'bg-slate-200 text-slate-600 border-slate-300'
                }`}>
                  {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Bubble Container */}
                <div className="space-y-1 text-xs">
                  <div className={`p-3.5 rounded-xl leading-relaxed shadow-sm whitespace-pre-wrap ${
                    isBot 
                      ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none' 
                      : 'bg-blue-600 text-white rounded-tr-none'
                  }`}>
                    {msg.text}

                    {/* Choice Select Buttons in Bubble */}
                    {msg.type === 'option_select' && msg.options && (
                      <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3">
                        {msg.options.map(opt => (
                          <button
                            key={opt}
                            onClick={() => handleOptionSelect(opt)}
                            className="bg-slate-50 hover:bg-blue-50/50 hover:border-blue-400 border border-slate-200 rounded-lg px-3.5 py-2.5 text-left text-[11px] font-semibold text-slate-700 hover:text-blue-700 transition-all flex items-center space-x-1.5 shadow-sm group cursor-pointer"
                          >
                            <CornerDownRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0" />
                            <span>{opt}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className={`text-[9px] text-slate-400 block font-mono ${!isBot ? 'text-right' : ''}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex items-center space-x-2 max-w-[50%] animate-pulse">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 border border-blue-700">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white border border-slate-200 p-3 rounded-xl rounded-tl-none shadow-sm flex items-center space-x-1">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          )}

          <div ref={chatBottomRef}></div>
        </div>

        {/* Input Text Form (Enabled only for text inputs, like justification) */}
        <div className="bg-white border-t border-slate-200 p-3 flex items-center space-x-2 shrink-0">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
            disabled={currentNode !== 'breached_justification_input'}
            placeholder={
              currentNode === 'breached_justification_input'
                ? "Type a detailed justification narrative (min 20 chars)..."
                : "Input disabled. Interact via choice buttons above."
            }
            className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-400"
          />
          <button
            onClick={handleSendText}
            disabled={currentNode !== 'breached_justification_input' || !inputText.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg transition-colors disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
