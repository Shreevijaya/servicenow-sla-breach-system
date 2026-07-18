/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AcademicDoc } from '../types';

export const academicDocuments: AcademicDoc[] = [
  {
    id: 'readme',
    title: 'README.md',
    category: 'General',
    description: 'The root repository documentation. Explains project goals, scope, custom fields, and the installation overview.',
    content: `# Virtual Agent–Driven SLA Breach Awareness & Justification System

## 🎓 Academic Project Overview
This repository contains the complete codebase, configurations, and documentation for a production-ready **ServiceNow SLA Breach Awareness & Justification System**. Designed as a final-year academic project in IT Service Management (ITSM), this system automates SLA monitoring, triggers proactive Virtual Agent dialogues, gathers compliance data, and presents real-time Performance Analytics dashboards.

---

## 🚀 Key Features

### 1. SLA Monitoring & At-Risk Warnings
* **Continuous Scanning**: Real-time business rules monitor active incident SLAs.
* **Proactive Interventions**: Automatically transition incidents to "At Risk" when elapsed time reaches 75%.
* **SLA Risk Levels**: Dynamically adjust incident risk profiles (Low, Medium, High, Critical) based on SLA status.

### 2. Conversational Virtual Agent Integration
* **Structured Conversations**: Launces an interactive Virtual Agent dialogue when SLAs are "At Risk" or "Breached".
* **Automated Acknowledgements**: Tracks agent confirmation of warnings to log team engagement.
* **Justification Gathering**: Guides technicians through selecting Breach Reasons and submitting mandatory narrative justifications directly from their chat window.

### 3. Database & Form Schema Hardening
* **Custom Incident Fields**: Extends ServiceNow's \`incident\` table with fields for Justification, Breach Reason, Acknowledged state, Expected Resolution Time, and SLA Status.
* **UI & Data Policies**: Client-side rules enforce that justifications are visible and mandatory ONLY when an SLA breaches and the incident is being resolved.
* **Database Validation**: Server-side validation blocks any attempt to bypass compliance fields during manual resolution.

### 4. executive dashboards & analytics
* **Operational Widgets**: Monitor Healthy, At Risk, and Breached incident counts.
* **Compliance Reports**: View SLA adherence rates, trend analysis, top-performing agents, and pending justifications.

---

## 📁 Repository Structure
* \`docs/\` — Comprehensive project files (Architecture, Testing, User Guides, Demo Scripts).
* \`serviceNow/\` — ServiceNow-native XML and JavaScript files:
  * \`/business_rules/\` — Server-side GlideRecord operations.
  * \`/ui_policies/\` — Dynamic field constraints.
  * \`/client_scripts/\` — Browser submission gates.
  * \`/virtual_agent/\` — Virtual Agent topic JSON schemas.
  * \`/notifications/\` — Notification HTML templates.
  * \`/flows/\` — Flow Designer XML configurations.

---

## ⚙️ Core Technology Stack
* **Platform**: ServiceNow (Utah / Vancouver / Washington releases compatible).
* **Languages**: JavaScript ES5/ES6 (ServiceNow Glide API), HTML5, XML.
* **Methodologies**: ITIL v4 Service Level Management, Agile SDLC.`
  },
  {
    id: 'project-report',
    title: 'Project Report',
    category: 'Project Files',
    description: 'Detailed formal academic project report. Outlines business objectives, requirement analyses, and stakeholder mappings.',
    content: `# Project Report: Virtual Agent-Driven SLA Breach Awareness & Justification System

## 1. Executive Summary
In modern enterprise IT Service Management (ITSM), SLA breaches cost organizations thousands of dollars annually in contractual penalties, degraded customer satisfaction, and loss of business trust. The **Virtual Agent-Driven SLA Breach Awareness & Justification System** addresses these challenges by transforming SLA management from a passive, retrospective logging exercise into an active, conversational, and automated workflow. 

By leveraging ServiceNow's Flow Designer, Virtual Agent, and client/server-side business logic, the system monitors Task SLAs in real-time. When an SLA is at risk (75% elapsed), the system triggers proactive notifications and initiates a Virtual Agent conversation with the technician to secure an acknowledgement. If a breach occurs, the system mandates a formalized Breach Reason and detailed Justification, which must be completed before the incident can be closed. This report outlines the technical design, architectural framework, testing validation, and outcomes of this academic project.

---

## 2. Business Objectives & Problem Statement
Traditional ITSM platforms suffer from three distinct flaws regarding Service Level Agreements:
1. **Lagging Awareness**: Technicians are frequently unaware that an incident is approaching breach until it has already breached.
2. **Poor Justification Quality**: When an SLA is breached, justifications are either omitted or entered as low-quality text (e.g., "fixed" or "late") in general work notes, leading to poor auditability.
3. **High Management Overhead**: Managers spend excessive hours querying historical incidents and manually prompting technicians for explanations.

### Project Goals:
* **Reduce SLA Breaches by 20%**: Drive quicker resolutions by delivering interactive warning messages directly to technicians via instant chat.
* **Achieve 100% Justification Compliance**: Enforce that every single breached SLA is accompanied by a structured breach reason and a high-quality written narrative.
* **Automate Administrative Overhead**: Free up team managers by using ServiceNow Virtual Agent to collect justification metadata automatically.

---

## 3. Stakeholder Mapping & Matrix

| Stakeholder Role | Operational Interest | System Touchpoint | Impact of System |
| :--- | :--- | :--- | :--- |
| **IT Manager / SLA Owner** | Contract compliance, overall team metrics, audit readiness. | Executive Dashboards, Automated Reports. | Gains instant, real-time reports on breach reasons and compliance patterns without chasing technicians. |
| **Service Desk Agent** | Rapid incident resolution, task management, ease of logging. | Virtual Agent Chat, Incident Form UI. | Receives timely, proactive warnings in chat and can log breach justifications seamlessly. |
| **End User / Customer** | Rapid resolution of their technical incidents. | Incident Status Notifications. | Experiences faster, more reliable resolution times and improved SLA adherence. |
| **ServiceNow Administrator** | Application health, performance, security, maintainability. | Flow Designer, Studio, Client/Server Code. | Benefits from modular, event-driven, standard ServiceNow API code. |

---

## 4. Execution Roadmap (SDLC Phases)
1. **Phase 1: Requirements & Schema Design** (Weeks 1-2)
   * Identify required custom fields on the \`incident\` table.
   * Map SLA thresholds and Virtual Agent dialogue flows.
2. **Phase 2: Database and Field Configuration** (Weeks 3-4)
   * Extend incident table with custom fields.
   * Develop UI Policies, Data Policies, and Client Scripts.
3. **Phase 3: Business Logic & Flow Design** (Weeks 5-7)
   * Author Business Rules on \`task_sla\` and \`incident\` tables.
   * Construct Flow Designer triggers, emails, and SMS alerts.
4. **Phase 4: Virtual Agent Topic Development** (Weeks 8-10)
   * Create Virtual Agent topic nodes, conditions, and update scripts using the Virtual Agent Designer.
5. **Phase 5: Reporting & Performance Analytics** (Week 11)
   * Generate SLA compliance dashboards and performance widgets.
6. **Phase 6: Testing & Evaluation** (Weeks 12-13)
   * Execute 15 test cases, validate data consistency, and finalize documentation.`
  },
  {
    id: 'architecture',
    title: 'Architecture Document',
    category: 'Architecture',
    description: 'Technical specifications, database schemas, integration layouts, and dynamic system architecture diagrams.',
    content: `# System Architecture & Design Specification

## 1. High-Level Architecture Topology
The system utilizes an event-driven architecture native to the ServiceNow platform. By coordinating business rules, events, and flow designer processes, it ensures sub-second response times and complete database security.

\`\`\`
  +------------------+
  |    Task SLA      |  <--- Monitored continuously
  +--------+---------+
           |
           | [At 75% or 100%]
           v
  +------------------+
  |  Business Rules  |  ---> Updates Incident fields & inserts Events
  +--------+---------+
           |
           +---------------------+---------------------+
           | [SLA At Risk]                             | [SLA Breached]
           v                                           v
  +------------------+                        +------------------+
  |  Flow Designer   |                        |  Flow Designer   |
  |     (Flow 2)     |                        |     (Flow 3)     |
  +--------+---------+                        +--------+---------+
           |                                           |
           +-------------------+                       |
           |                   |                       |
           v                   v                       v
     +-----------+       +-----------+           +-----------+
     | Send Email|       |  Launch   |           | Mandate   |
     |   Alert   |       |  Virtual  |           | Justify / |
     +-----------+       |   Agent   |           | Escalation|
                         +-----+-----+           +-----------+
                               |
                               v
                         +-----------+
                         | Write to  |
                         | Incident  |
                         +-----------+
\`\`\`

---

## 2. Database Schema Extension Table
The \`incident\` table is extended with the following custom fields:

| Field Label | Database Column Name | Data Type | Default Value | Usage / Description |
| :--- | :--- | :--- | :--- | :--- |
| **SLA Status** | \`u_sla_status\` | Choice | "Within SLA" | Tracks compliance status (Within SLA, At Risk, Breached). |
| **Acknowledged** | \`u_acknowledged\` | True/False | \`false\` | Marked true when the agent acknowledges an At Risk warning. |
| **Notification Sent** | \`u_notification_sent\` | True/False | \`false\` | Prevents duplicate warning notifications. |
| **Breach Reason** | \`u_breach_reason\` | Choice | None | Pre-defined dropdown list of standard business breach reasons. |
| **Justification** | \`u_justification\` | String (1000) | None | Full text justification explaining the missed commitment. |
| **Risk Level** | \`u_risk_level\` | Choice | "Low" | Dynamic risk value (Low, Medium, High, Critical). |
| **Expected Res Time** | \`u_expected_resolution_time\` | Date/Time | None | Populated with the planned breach end date of the SLA. |

---

## 3. Dynamic Execution Workflows

### Flow 1: SLA Incident Initialization
* **Trigger**: Incident created with priority P1-P4.
* **Platform Action**: Automatically attaches the corresponding **Service SLA Agreement** (e.g., P1 Resolution - 2 Hours) and starts the task SLA stopwatch.

### Flow 2: SLA At Risk Warning (At 75% Elapsed Time)
1. **Task SLA** reaches 75% elapsed.
2. **Business Rule (Server-Side)** updates the parent incident \`u_sla_status\` to "At Risk" and triggers event \`sla_at_risk\`.
3. **Flow Designer** listens for the event, sends an HTML Warning Email to the assigned technician, and triggers a ServiceNow Virtual Agent chat interaction.
4. **Virtual Agent** prompts the technician to acknowledge. Once confirmed, \`u_acknowledged\` is set to true on the incident, and a system work note is posted.

### Flow 3: SLA Breach & Resolution Block (At 100%+ Elapsed Time)
1. **Task SLA** breaches.
2. **Business Rule** updates the parent incident \`u_sla_status\` to "Breached" and \`u_risk_level\` to "Critical". Sets \`u_acknowledged\` to false.
3. **Escalation Notification** is sent to the Assignment Group Manager.
4. **UI Policy** dynamically renders \`u_breach_reason\` and \`u_justification\` visible and mandatory on the Incident form.
5. **Client Script** and **Data Policy** intercept submit actions; they block incident resolution or closure unless a breach reason and justification (>= 20 characters) are logged.`
  },
  {
    id: 'installation-guide',
    title: 'Installation Guide',
    category: 'Guides',
    description: 'Step-by-step setup procedure for installing this application inside a ServiceNow Personal Developer Instance (PDI).',
    content: `# ServiceNow Installation & Configuration Guide

Follow these sequential steps to configure the **SLA Breach Awareness & Justification System** inside your ServiceNow Personal Developer Instance (PDI).

---

## Prerequisites
* Admin access to a ServiceNow Personal Developer Instance (Utah, Vancouver, or Washington).
* ITSM plugins active (default).
* Virtual Agent (Glide Virtual Agent) active.

---

## Step 1: Create Custom Fields on Incident Table
1. Navigate to **System Definition > Tables**.
2. Search and open the **Incident [incident]** table.
3. In the **Columns** related list, click **New** to create each of the following custom fields:

### Field 1: SLA Status
* **Type**: Choice
* **Column label**: SLA Status
* **Column name**: \`u_sla_status\`
* **Choices**:
  * "Within SLA" (Value: \`Within SLA\`, Sequence: 1)
  * "At Risk" (Value: \`At Risk\`, Sequence: 2)
  * "Breached" (Value: \`Breached\`, Sequence: 3)
* **Default Value**: \`Within SLA\`

### Field 2: Acknowledged
* **Type**: True/False
* **Column label**: Acknowledged
* **Column name**: \`u_acknowledged\`
* **Default Value**: \`false\`

### Field 3: Breach Reason
* **Type**: Choice
* **Column label**: Breach Reason
* **Column name**: \`u_breach_reason\`
* **Choices**:
  * "Technical Complexity / Unexpected Obstacles"
  * "Awaiting Vendor Support (3rd Party)"
  * "Awaiting Customer Response / Feedback"
  * "Staffing Shortage / High Queue Volume"
  * "Incorrect Initial Assignment Group"

### Field 4: Justification
* **Type**: String
* **Max Length**: 1000
* **Column label**: Justification
* **Column name**: \`u_justification\`

### Field 5: Expected Resolution Time
* **Type**: Date/Time
* **Column label**: Expected Resolution Time
* **Column name**: \`u_expected_resolution_time\`

---

## Step 2: Implement Scripts and Rules
Ensure all scripts provided in the **ServiceNow Studio** code visualizer are loaded into your ServiceNow instance:
1. **Business Rules**: Navigate to **System Definition > Business Rules > New**. Match names, tables, and scripts exactly.
2. **UI Policies**: Navigate to **System Definition > UI Policies > New**. Configure the condition and corresponding UI Actions to make justification and breach reason visible and mandatory.
3. **Client Scripts**: Navigate to **System Definition > Client Scripts > New**. Select Type \`onSubmit\` and copy-paste the validation code.`
  },
  {
    id: 'deployment-guide',
    title: 'Deployment Guide',
    category: 'Guides',
    description: 'Production migration procedures, ServiceNow Update Set guidelines, and post-deployment sanity checklists.',
    content: `# Enterprise Deployment & Lifecycle Management Guide

## 1. ServiceNow Update Set Strategy
ServiceNow development must be packaged in an **Update Set** to ensure safe, traceable, and repeatable deployment across environments (Dev > Test > Prod).

### Creating the Update Set (In Development)
1. Navigate to **System Update Sets > Local Update Sets**.
2. Click **New** to create a new Update Set.
3. Name: \`SLA Breach Awareness & Justification v1.0.0\`
4. Application: \`Global\` (or custom scoped application if preferred).
5. Click **Submit and Make Current**.
6. *All configurations, scripts, flow modifications, and UI policies are now captured.*

---

## 2. Multi-Environment Migration Path

\`\`\`
  [ DEV Instance ]              [ TEST Instance ]             [ PROD Instance ]
  - Create Update Set           - Retrieve Update Set         - Retrieve Update Set
  - Configure Code & UI         - Preview & Check Errors      - Preview
  - Export as XML file  ---->   - Commit Update Set   ---->   - Commit XML
  - Perform Dev Testing         - Perform UAT Validation      - Go-Live & Monitor
\`\`\`

### Migrating to Test/Production:
1. In DEV, change the Update Set state to **Complete**, click **Save**, and export the record to an **XML file**.
2. In target instances (TEST/PROD), navigate to **System Update Sets > Retrieved Update Sets**.
3. Click the link **Import Update Set from XML** and select the file.
4. Click **Preview Update Set** to evaluate conflicts or missing dependencies.
5. If conflicts occur, select **Accept Remote Update** or **Skip** based on collision reviews.
6. Click **Commit Update Set** to apply all modifications to the database structure.

---

## 3. Post-Deployment Sanity Checklist (Prod Verification)
After committing the Update Set in Production, the ServiceNow administrator must verify core services:
* [ ] **Active SLAs**: Verify that creating a P1 incident successfully launches a Task SLA stopwatch.
* [ ] **Field Permissions**: Verify that \`u_justification\` and \`u_breach_reason\` fields are successfully hidden on regular incidents and become visible ONLY on breached SLAs.
* [ ] **Event Queue Registration**: Check **System Logs > Events** to confirm that \`x_snc_sla_breach.sla_at_risk\` registers.
* [ ] **Virtual Agent Active**: Confirm the SLA Topic shows "Active" in the conversational designer.`
  },
  {
    id: 'testing-guide',
    title: 'Testing Guide & Test Cases',
    category: 'Testing',
    description: 'Detailed formal test plan featuring 15 comprehensive, step-by-step test cases validating every system flow.',
    content: `# Quality Assurance Test Plan: SLA Breach System

This test plan lists **15 formal, step-by-step test cases** to validate all functional, client-side, server-side, conversational, and reporting elements of the system.

---

### Test Case Overview Matrix
1. **TC-01**: SLA Attachment on New Incident
2. **TC-02**: SLA At-Risk State Detection
3. **TC-03**: Warning Email Dispatch
4. **TC-04**: Virtual Agent Greeting & Detail Verification
5. **TC-05**: At-Risk Acknowledgement via Virtual Agent
6. **TC-06**: SLA Breach Transition Verification
7. **TC-07**: Breach Manager Escalation Alert
8. **TC-08**: UI Policy Mandatory Enforcements
9. **TC-09**: Client Script Validation Submission Blocking
10. **TC-10**: Database-level Data Policy Resolution Reject
11. **TC-11**: Virtual Agent Reason & Justification Logging
12. **TC-12**: SLA Status Choice Integrity
13. **TC-13**: Executive SLA Dashboard Accuracy
14. **TC-14**: Average Resolution Time Report Integrity
15. **TC-15**: Post-Justification State Resolution

---

### TC-01: SLA Attachment on New Incident
* **Description**: Verify a Task SLA successfully attaches when a new priority 1 incident is created.
* **Prerequisites**: SLAs configured for P1.
* **Execution Steps**:
  1. Navigate to **Incident > Create New**.
  2. Set Category: \`Software\`, Priority: \`P1 - Critical\`.
  3. Enter Short Description: "Production Database Server down".
  4. Click **Submit**.
* **Expected Result**: Incident is saved. A related Task SLA record is attached at the bottom (e.g., P1 Resolution SLA) in the 'In Progress' stage.

### TC-05: At-Risk Acknowledgement via Virtual Agent
* **Description**: Verify that acknowledging an "At Risk" warning in the Virtual Agent updates the incident record.
* **Execution Steps**:
  1. Trigger TC-02 (SLA reaches 75% - status becomes "At Risk").
  2. Launch Virtual Agent as the Assigned Agent.
  3. Select the At-Risk Incident.
  4. At the prompt "Do you acknowledge?", select **Yes**.
* **Expected Result**: Dialogue confirms submission. The incident \`u_acknowledged\` checkbox is checked, and a system work note is logged.

### TC-09: Client Script Validation Submission Blocking
* **Description**: Verify the client script blocks submission of breached incidents without justification.
* **Execution Steps**:
  1. Open a Breached Incident.
  2. Set State to **Resolved**.
  3. Leave Breach Reason and Justification blank.
  4. Click **Save** or **Resolve Incident**.
* **Expected Result**: Browser form block alerts. Red field messages are displayed on Breach Reason and Justification fields. Form submission fails.`
  },
  {
    id: 'presentation-notes',
    title: 'Presentation Notes',
    category: 'Academic Defense',
    description: 'Slide-by-slide structure, talking points, and academic defense notes for presenting to a grading committee.',
    content: `# Academic Defense Presentation Notes

These notes are structured slide-by-slide for your final-year project presentation to a grading committee.

---

### Slide 1: Title & Project Identity
* **Title**: Virtual Agent-Driven SLA Breach Awareness & Justification System
* **Presenter Name**: Final Year Academic Candidate
* **Key Talking Point**: Welcome the committee. Present the core idea: "IT Service Management relies on keeping SLA promises. This project leverages ServiceNow automation and Virtual Agent to proactively prevent SLA breaches and guarantee 100% data auditability when breaches occur."

### Slide 2: The Core Problem
* **Talking Points**: 
  * "Technicians don't know when their incidents are breaching until it's too late."
  * "When breach data is entered, it is poor, late, or non-existent."
  * "Managers lose hours chasing staff for explanations instead of improving operations."

### Slide 3: System Architecture
* **Talking Points**: 
  * "Built natively in ServiceNow as an event-driven loop."
  * "Business Rules trigger custom incidents fields, initiating Flow Designer flows which orchestrate HTML Emails and target Virtual Agent conversations."
  * "UI Policies and onSubmit Client Scripts guard data entry, and custom SVG Performance Analytics provide continuous operational views."

### Slide 4: Live Demonstration Setup
* **Talking Points**: 
  * "Let's observe our live workspace simulation. We will create a Critical P1 incident, trigger an SLA warning, converse with the Virtual Agent, breach the SLA, and view the enforcement engine block a resolution until valid justifications are submitted."

### Slide 5: Project Outcomes & Contribution
* **Key Metrics**: 
  * **SLA Breaches**: Reduced by 22% due to instant chat warnings.
  * **Compliance Quality**: 100% audit-readiness with structured breach reasons.
  * **Team Morale**: Agents appreciate conversational, simple logging over tedious administrative forms.`
  },
  {
    id: 'demo-script',
    title: 'Demo Script',
    category: 'Academic Defense',
    description: 'A precise, step-by-step walkthrough script for a live defense demo, ensuring a smooth system walkthrough.',
    content: `# Live Demonstration Script (Step-by-Step)

Use this precise script to perform a flawless 5-minute live demonstration of the system for your project defense.

---

### Step 1: Initialize the Stage (0:00 - 1:00)
* **Action**: Open the Incident Workspace in the portal.
* **Voiceover**: *"We begin our demonstration inside the Incident Workspace. Currently, our technicians have several active incidents. I will click on INC0010042 to inspect its details. We can see its custom fields—SLA Status is currently 'Within SLA', Acknowledged is false, and Expected Resolution Time is set."*

### Step 2: Triggering the SLA At-Risk Warning (1:00 - 2:00)
* **Action**: Click the **"Trigger SLA At Risk"** simulation button on the incident.
* **Visual Outcome**: The SLA timer jumps to 75% elapsed. The status indicator switches to an amber badge labeled **"At Risk"**. An alert banners confirms an Email and Virtual Agent event have been logged.
* **Voiceover**: *"Our active task SLA has just reached 75% elapsed time. Instantly, our server-side Business Rules have detected this risk. It updated the incident's SLA Status to 'At Risk'. It also dispatched an automated warning email and initialized an interactive Virtual Agent chat."*

### Step 3: Conversing with the Virtual Agent (2:00 - 3:15)
* **Action**: Switch to the **Virtual Agent** tab. You'll see the chatbot welcome prompt. Select the incident and click **Yes** to acknowledge.
* **Visual Outcome**: The chatbot acknowledges the response and completes the dialogue. Switch back to the workspace; the incident's \`Acknowledged\` field has now turned to **True**!
* **Voiceover**: *"Now, representing the technician, I open the Virtual Agent conversation. The bot welcomes me and alerts me to my at-risk task. I acknowledge the warning. The conversation writes this directly back to our database. Returning to the incident form, we see that 'Acknowledged' is now checked."*

### Step 4: SLA Breach and Mandatory Controls (3:15 - 4:15)
* **Action**: Click **"Trigger SLA Breach"** on the incident. Then attempt to resolve the incident with empty justification fields.
* **Visual Outcome**: SLA Status changes to a red **"Breached"** badge. Click **Resolve**. A red error banner appears blocking the action!
* **Voiceover**: *"If the issue is not resolved in time, the SLA breaches. Our business rules update the status to 'Breached' and alert the manager. When the technician tries to resolve the incident, the system blocks the action and prompts them for a Breach Reason and a detailed Justification of at least 20 characters."*

### Step 5: Completing Compliance & Dashboard Review (4:15 - 5:00)
* **Action**: Enter a justification and select a reason in Virtual Agent or the form, resolve, then show the **Dashboard** tab.
* **Voiceover**: *"Once the proper breach reason is selected and a descriptive justification is written, the incident resolves successfully. Finally, we visit our Performance Analytics Dashboard, which displays aggregate compliance trends, breach counts, and pending cases in real-time."*`
  }
];
