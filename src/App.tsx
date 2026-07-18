/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import IncidentWorkspace from './components/IncidentWorkspace';
import VirtualAgent from './components/VirtualAgent';
import DashboardView from './components/DashboardView';
import ServiceNowStudio from './components/ServiceNowStudio';
import DocsHub from './components/DocsHub';
import { Incident } from './types';

// Seed initial mock incidents with realistic Task SLAs
const initialIncidents: Incident[] = [
  {
    id: 'inc-1',
    number: 'INC0010042',
    short_description: 'P1: Critical database server failure on primary SQL cluster',
    description: 'The production SQL cluster node-B suffered an unexpected hardware crash. Automated failover failed, causing database queries to timeout across ERP applications. Immediate failback attempts are yielding system resource locks.',
    priority: 'P1 - Critical',
    state: 'In Progress',
    category: 'Database / SQL Server',
    assigned_to: 'Bandari Shreevijaya',
    sys_created_on: '2026-07-17 21:00:15',
    u_sla_status: 'Within SLA',
    u_justification: '',
    u_breach_reason: '',
    u_acknowledged: false,
    u_notification_sent: false,
    u_risk_level: 'Low',
    u_expected_resolution_time: '2026-07-17 23:00:15',
    sla: {
      sys_id: 'sla-7c01283',
      sla_definition: 'Priority 1 Resolution (2 Hours)',
      stage: 'In Progress',
      start_time: '2026-07-17 21:00:15',
      original_duration_seconds: 7200, // 2 hours
      elapsed_percentage: 15,
      time_remaining_seconds: 6120 // 1 hour 42 mins
    }
  },
  {
    id: 'inc-2',
    number: 'INC0010085',
    short_description: 'P2: Corporate Exchange Server delayed synchronization',
    description: 'Users are complaining that emails are delayed in arrival by up to 15 minutes. Exchange mail queue is mounting. CPU consumption on exchange-01 VM is pinned at 98%. Re-indexing service has been initiated.',
    priority: 'P2 - High',
    state: 'In Progress',
    category: 'E-mail / Messaging',
    assigned_to: 'Bandari Shreevijaya',
    sys_created_on: '2026-07-17 18:30:00',
    u_sla_status: 'At Risk',
    u_justification: '',
    u_breach_reason: '',
    u_acknowledged: false,
    u_notification_sent: true,
    u_risk_level: 'High',
    u_expected_resolution_time: '2026-07-17 22:30:00',
    sla: {
      sys_id: 'sla-8d99042',
      sla_definition: 'Priority High Resolution (4 Hours)',
      stage: 'In Progress',
      start_time: '2026-07-17 18:30:00',
      original_duration_seconds: 14400, // 4 hours
      elapsed_percentage: 78,
      time_remaining_seconds: 3168 // 52 minutes
    }
  },
  {
    id: 'inc-3',
    number: 'INC0010099',
    short_description: 'P3: Global VPN Client connection drop on macOS Sequoia',
    description: 'Since the operating system upgrade, remote employees are experiencing disconnection loops from VPN clients. Split tunneling configuration might need adjustments. Log files indicate a handshake peer timeout.',
    priority: 'P3 - Moderate',
    state: 'In Progress',
    category: 'Network / VPN',
    assigned_to: 'Sarah Jenkins',
    sys_created_on: '2026-07-17 14:00:00',
    u_sla_status: 'Breached',
    u_justification: '',
    u_breach_reason: '',
    u_acknowledged: false,
    u_notification_sent: true,
    u_risk_level: 'Critical',
    u_expected_resolution_time: '2026-07-17 22:00:00',
    sla: {
      sys_id: 'sla-9a11002',
      sla_definition: 'Priority Moderate Resolution (8 Hours)',
      stage: 'Breached',
      start_time: '2026-07-17 14:00:00',
      original_duration_seconds: 28800, // 8 hours
      elapsed_percentage: 104,
      time_remaining_seconds: 0 // Breached!
    }
  },
  {
    id: 'inc-4',
    number: 'INC0010104',
    short_description: 'P4: Printer in third floor HR operations room is jamming',
    description: 'The primary office printer in the HR suite keeps crimping paper in the feeder-tray B. Technicians have cleared debris, but rollers appear warped and might require replacement parts from vendor catalog.',
    priority: 'P4 - Low',
    state: 'In Progress',
    category: 'Hardware / Printer',
    assigned_to: 'Alex Rivera',
    sys_created_on: '2026-07-17 08:00:00',
    u_sla_status: 'Within SLA',
    u_justification: '',
    u_breach_reason: '',
    u_acknowledged: false,
    u_notification_sent: false,
    u_risk_level: 'Low',
    u_expected_resolution_time: '2026-07-18 08:00:00',
    sla: {
      sys_id: 'sla-0a88151',
      sla_definition: 'Priority Low Resolution (24 Hours)',
      stage: 'In Progress',
      start_time: '2026-07-17 08:00:00',
      original_duration_seconds: 86400, // 24 hours
      elapsed_percentage: 35,
      time_remaining_seconds: 56160
    }
  },
  {
    id: 'inc-5',
    number: 'INC0010031',
    short_description: 'P1: ERP Performance Degradation under heavy concurrent load',
    description: 'Accounting users report severe latency (exceeding 25 seconds per submission) during the fiscal quarter-end reporting cycle. System is healthy in isolated environments.',
    priority: 'P1 - Critical',
    state: 'Resolved',
    category: 'Enterprise Software',
    assigned_to: 'Sarah Jenkins',
    sys_created_on: '2026-07-17 17:00:00',
    u_sla_status: 'Breached',
    u_justification: 'We had to wait for vendor escalation (SAP Level-3 Support) to provide the hotspot indexing patch, which took 3 hours beyond our standard SLA window. The patch has been applied and performance is fully restored.',
    u_breach_reason: 'Awaiting Vendor Support (3rd Party)',
    u_acknowledged: true,
    u_notification_sent: true,
    u_risk_level: 'Critical',
    u_expected_resolution_time: '2026-07-17 19:00:00',
    sla: {
      sys_id: 'sla-7a22119',
      sla_definition: 'Priority 1 Resolution (2 Hours)',
      stage: 'Completed',
      start_time: '2026-07-17 17:00:00',
      original_duration_seconds: 7200,
      elapsed_percentage: 250,
      time_remaining_seconds: 0
    }
  }
];

export default function App() {
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>('inc-1');
  const [currentTab, setCurrentTab] = useState<string>('workspace');
  const [preSelectedIncidentId, setPreSelectedIncidentId] = useState<string | null>(null);

  // 1. Real-time SLA Stopwatch countdown timer loop
  useEffect(() => {
    const timer = setInterval(() => {
      setIncidents(prevIncidents => {
        return prevIncidents.map(inc => {
          // Only tick active SLAs that are not completed (Incident state not Resolved/Closed)
          if (inc.sla && inc.state === 'In Progress' && inc.u_sla_status !== 'Breached') {
            const newSecondsLeft = Math.max(inc.sla.time_remaining_seconds - 1, 0);
            const originalSeconds = inc.sla.original_duration_seconds;
            const elapsedPercentage = ((originalSeconds - newSecondsLeft) / originalSeconds) * 100;

            let newSlaStatus = inc.u_sla_status;
            let newRiskLevel = inc.u_risk_level;

            // Trigger reactive SLA states
            if (newSecondsLeft <= 0) {
              newSlaStatus = 'Breached';
              newRiskLevel = 'Critical';
              inc.u_acknowledged = false; // Breach clears previous warning acks
            } else if (elapsedPercentage >= 75) {
              newSlaStatus = 'At Risk';
              newRiskLevel = 'High';
            }

            return {
              ...inc,
              u_sla_status: newSlaStatus,
              u_risk_level: newRiskLevel,
              sla: {
                ...inc.sla,
                time_remaining_seconds: newSecondsLeft,
                elapsed_percentage: elapsedPercentage,
                stage: newSecondsLeft <= 0 ? 'Breached' : 'In Progress'
              }
            };
          }
          return inc;
        });
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 2. Incident Update handler (called from Workspace, Virtual Agent)
  const handleUpdateIncident = (updated: Incident) => {
    setIncidents(prev => prev.map(inc => inc.id === updated.id ? updated : inc));
  };

  // 3. Life-Cycle Simulation triggers
  const handleTriggerSimulation = (id: string, action: 'at_risk' | 'breach' | 'reset') => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === id && inc.sla) {
        if (action === 'at_risk') {
          // Set to 78% elapsed (At Risk threshold starts at 75%)
          const newSeconds = Math.round(inc.sla.original_duration_seconds * 0.22);
          return {
            ...inc,
            u_sla_status: 'At Risk',
            u_risk_level: 'High',
            u_notification_sent: true,
            u_acknowledged: false,
            sla: {
              ...inc.sla,
              time_remaining_seconds: newSeconds,
              elapsed_percentage: 78,
              stage: 'In Progress'
            }
          };
        } else if (action === 'breach') {
          // Breach: remaining time is 0
          return {
            ...inc,
            u_sla_status: 'Breached',
            u_risk_level: 'Critical',
            u_notification_sent: true,
            u_acknowledged: false,
            sla: {
              ...inc.sla,
              time_remaining_seconds: 0,
              elapsed_percentage: 104,
              stage: 'Breached'
            }
          };
        } else if (action === 'reset') {
          // Reset to healthy 15% elapsed
          const newSeconds = Math.round(inc.sla.original_duration_seconds * 0.85);
          return {
            ...inc,
            u_sla_status: 'Within SLA',
            u_risk_level: 'Low',
            u_acknowledged: false,
            u_notification_sent: false,
            u_breach_reason: '',
            u_justification: '',
            sla: {
              ...inc.sla,
              time_remaining_seconds: newSeconds,
              elapsed_percentage: 15,
              stage: 'In Progress'
            }
          };
        }
      }
      return inc;
    }));
  };

  // 4. Virtual Agent navigation shortcut
  const handleLaunchVirtualAgent = (incidentId: string) => {
    setPreSelectedIncidentId(incidentId);
    setCurrentTab('agent');
  };

  // Calculate badges counts for the Sidebar
  const atRiskCount = incidents.filter(i => i.u_sla_status === 'At Risk' && !i.u_acknowledged).length;
  const breachedCount = incidents.filter(i => i.u_sla_status === 'Breached' && !i.u_acknowledged).length;
  const pendingCount = incidents.filter(i => i.u_sla_status === 'Breached' && !i.u_justification).length;

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#eef2f5] font-sans text-slate-800" id="sn-app-container">
      {/* Platform Header */}
      <Header />

      {/* Main Content Layout splits left Navigation from Workspace modules */}
      <div className="flex-1 flex overflow-hidden">
        {/* ServiceNow Sidebar Navigator */}
        <Sidebar 
          currentTab={currentTab} 
          setCurrentTab={setCurrentTab} 
          badgeCounts={{
            atRisk: atRiskCount,
            breached: breachedCount,
            pendingJustifications: pendingCount
          }}
        />

        {/* Dynamic Viewports Switcher */}
        <main className="flex-1 flex flex-col min-w-0 h-full relative" id="main-viewport-panel">
          {currentTab === 'workspace' && (
            <IncidentWorkspace 
              incidents={incidents}
              selectedIncidentId={selectedIncidentId}
              setSelectedIncidentId={setSelectedIncidentId}
              onUpdateIncident={handleUpdateIncident}
              onTriggerSimulation={handleTriggerSimulation}
              onLaunchVirtualAgent={handleLaunchVirtualAgent}
            />
          )}

          {currentTab === 'agent' && (
            <VirtualAgent 
              incidents={incidents}
              onUpdateIncident={handleUpdateIncident}
              preSelectedIncidentId={preSelectedIncidentId}
              setPreSelectedIncidentId={setPreSelectedIncidentId}
            />
          )}

          {currentTab === 'dashboard' && (
            <DashboardView 
              incidents={incidents}
              onSelectIncident={setSelectedIncidentId}
              setCurrentTab={setCurrentTab}
            />
          )}

          {currentTab === 'studio' && (
            <ServiceNowStudio />
          )}

          {currentTab === 'docs' && (
            <DocsHub />
          )}
        </main>
      </div>
    </div>
  );
}
