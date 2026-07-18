# Project Report: Virtual Agent-Driven SLA Breach Awareness & Justification System

Please read this report within the main UI portal or download the complete academic defense files.
This project addresses the critical operational issue of Service Level Agreement (SLA) breaches within ServiceNow ITSM.

---

## 1. Executive Summary
In modern enterprise IT Service Management (ITSM), SLA breaches cost organizations thousands of dollars annually in contractual penalties, degraded customer satisfaction, and loss of business trust. The Virtual Agent-Driven SLA Breach Awareness & Justification System addresses these challenges by transforming SLA management from a passive, retrospective logging exercise into an active, conversational, and automated workflow.

## 2. Business Objectives & Problem Statement
Traditional ITSM platforms suffer from three distinct flaws regarding Service Level Agreements:
1. Lagging Awareness: Technicians are frequently unaware that an incident is approaching breach until it has already breached.
2. Poor Justification Quality: When an SLA is breached, justifications are either omitted or entered as low-quality text in general work notes, leading to poor auditability.
3. High Management Overhead: Managers spend excessive hours querying historical incidents and manually prompting technicians for explanations.

## 3. Database Schema Extension Table
The 'incident' table is extended with:
- SLA Status (u_sla_status)
- Acknowledged (u_acknowledged)
- Breach Reason (u_breach_reason)
- Justification (u_justification)
- Expected Resolution Time (u_expected_resolution_time)
- Risk Level (u_risk_level)
- Notification Sent (u_notification_sent)
