/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Incident {
  id: string;
  number: string;
  short_description: string;
  description: string;
  priority: 'P1 - Critical' | 'P2 - High' | 'P3 - Moderate' | 'P4 - Low';
  state: 'New' | 'In Progress' | 'On Hold' | 'Resolved' | 'Closed';
  assigned_to: string;
  category: string;
  sys_created_on: string;
  u_sla_status: 'Within SLA' | 'At Risk' | 'Breached';
  u_justification: string;
  u_breach_reason: string;
  u_acknowledged: boolean;
  u_notification_sent: boolean;
  u_risk_level: 'Low' | 'Medium' | 'High' | 'Critical';
  u_expected_resolution_time: string;
  sla?: TaskSLA;
}

export interface TaskSLA {
  sys_id: string;
  sla_definition: string;
  stage: 'In Progress' | 'Completed' | 'Breached' | 'Paused';
  start_time: string;
  original_duration_seconds: number;
  elapsed_percentage: number;
  time_remaining_seconds: number;
}

export interface Message {
  id: string;
  sender: 'system' | 'agent' | 'user';
  text: string;
  timestamp: string;
  options?: string[];
  type?: 'text' | 'incident_card' | 'option_select' | 'input_required';
}

export interface CodeArtifact {
  path: string;
  filename: string;
  category: string;
  language: 'javascript' | 'json' | 'xml' | 'html' | 'markdown';
  description: string;
  code: string;
}

export interface AcademicDoc {
  id: string;
  title: string;
  category: string;
  content: string;
  description: string;
}
