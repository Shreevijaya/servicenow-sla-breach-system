/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CodeArtifact } from '../types';

export const servicenowCodeArtifacts: CodeArtifact[] = [
  {
    path: 'serviceNow/business_rules/sla_at_risk_detector.js',
    filename: 'sla_at_risk_detector.js',
    category: 'Business Rules',
    language: 'javascript',
    description: 'Runs on the task_sla table. Detects when an active Incident SLA reaches 75% elapsed time, updates the parent incident SLA Status, sets risk level, and triggers the escalation event.',
    code: `/**
 * Name: Incident SLA At Risk Detector
 * Table: Task SLA [task_sla]
 * Active: True
 * When: Before / Update
 * Condition: current.percentage >= 75 && current.percentage < 100 && current.stage == 'in_progress' && current.task.sys_class_name == 'incident'
 */
(function executeRule(current, previous /*null when async*/) {
    // 1. Get the parent Incident record
    var incidentGr = new GlideRecord('incident');
    if (incidentGr.get(current.task)) {
        // Prevent redundant updates
        if (incidentGr.u_sla_status != 'At Risk') {
            gs.info('SLA Breach System: SLA ' + current.sla.name + ' for ' + incidentGr.number + ' is AT RISK (' + Math.round(current.percentage) + '%)');
            
            // 2. Update custom fields on Incident
            incidentGr.u_sla_status = 'At Risk';
            incidentGr.u_risk_level = 'High';
            incidentGr.u_expected_resolution_time = current.planned_end_time;
            
            // 3. Trigger events for notifications and Flow Designer
            gs.eventQueue('x_snc_sla_breach.sla_at_risk', incidentGr, current.sys_id, incidentGr.assigned_to);
            
            // 4. Update the Incident record
            incidentGr.update();
        }
    }
})(current, previous);`
  },
  {
    path: 'serviceNow/business_rules/sla_breached_handler.js',
    filename: 'sla_breached_handler.js',
    category: 'Business Rules',
    language: 'javascript',
    description: 'Runs on task_sla. Handles the transition when an SLA actually breaches (100%+), flags the incident, initiates manager alerts, and makes justification fields mandatory.',
    code: `/**
 * Name: Incident SLA Breached Handler
 * Table: Task SLA [task_sla]
 * Active: True
 * When: After / Update
 * Condition: current.stage == 'breached' && previous.stage != 'breached' && current.task.sys_class_name == 'incident'
 */
(function executeRule(current, previous /*null when async*/) {
    var incidentGr = new GlideRecord('incident');
    if (incidentGr.get(current.task)) {
        gs.warn('SLA Breach System: SLA ' + current.sla.name + ' for ' + incidentGr.number + ' has BREACHED!');
        
        // 1. Update SLA fields on incident
        incidentGr.u_sla_status = 'Breached';
        incidentGr.u_risk_level = 'Critical';
        incidentGr.u_acknowledged = false; // Reset acknowledgement for justification flow
        
        // 2. Log audit history
        incidentGr.work_notes = "SLA BREACH ALERT: The SLA '" + current.sla.name + "' has breached. A mandatory Virtual Agent session has been initiated for the assigned agent to provide justification.";
        
        // 3. Queue SLA Breach notification for Manager
        gs.eventQueue('x_snc_sla_breach.sla_breached_manager_alert', incidentGr, incidentGr.assignment_group.manager, current.sys_id);
        
        // 4. Update record
        incidentGr.update();
    }
})(current, previous);`
  },
  {
    path: 'serviceNow/business_rules/justification_validator.js',
    filename: 'justification_validator.js',
    category: 'Business Rules',
    language: 'javascript',
    description: 'Ensures data integrity at the database level. Prevents incident resolution or closure if the SLA was breached but no valid justification has been supplied.',
    code: `/**
 * Name: Enforce SLA Justification on Resolve
 * Table: Incident [incident]
 * Active: True
 * When: Before / Update
 * Condition: (current.state.changesTo(6) || current.state.changesTo(7)) && current.u_sla_status == 'Breached'
 * (State 6 = Resolved, State 7 = Closed)
 */
(function executeRule(current, previous /*null when async*/) {
    // Check if justification or breach reason is empty
    if (JSUtil.nil(current.u_justification) || JSUtil.nil(current.u_breach_reason)) {
        gs.addErrorMessage('SLA Breach System: This incident breached its SLA. You MUST select a Breach Reason and write a detailed Justification before resolving this record.');
        current.setAbortAction(true);
    } else if (current.u_justification.toString().trim().length < 20) {
        gs.addErrorMessage('SLA Breach System: The Justification provided is too short. Please provide a detailed description (minimum 20 characters) explaining the root cause and mitigation steps.');
        current.setAbortAction(true);
    } else {
        // Justification passes, auto-acknowledge
        current.u_acknowledged = true;
        gs.info('SLA Breach System: SLA justification accepted for ' + current.number);
    }
})(current, previous);`
  },
  {
    path: 'serviceNow/ui_policies/make_justification_mandatory.json',
    filename: 'make_justification_mandatory.json',
    category: 'UI Policies',
    language: 'json',
    description: 'ServiceNow UI Policy configuration in JSON metadata form. Sets fields visible and mandatory dynamically on the browser when SLA Status is Breached.',
    code: `{
  "short_description": "Make Justification Mandatory on SLA Breach",
  "table": "incident",
  "active": true,
  "conditions": [
    {
      "field": "u_sla_status",
      "operator": "=",
      "value": "Breached"
    }
  ],
  "ui_policy_actions": [
    {
      "field": "u_justification",
      "visible": "true",
      "mandatory": "true",
      "read_only": "false"
    },
    {
      "field": "u_breach_reason",
      "visible": "true",
      "mandatory": "true",
      "read_only": "false"
    },
    {
      "field": "u_acknowledged",
      "visible": "true",
      "mandatory": "false",
      "read_only": "true"
    }
  ],
  "on_load": true,
  "reverse_if_false": true
}`
  },
  {
    path: 'serviceNow/client_scripts/validate_justification_on_submit.js',
    filename: 'validate_justification_on_submit.js',
    category: 'Client Scripts',
    language: 'javascript',
    description: 'Runs client-side on incident submission. Prevents user submit actions in the browser and displays user-friendly field-level error feedback if justification is missing or insufficient.',
    code: `/**
 * Type: onSubmit
 * Table: Incident
 * Active: True
 * Description: Validates justification field quality before form submission.
 */
function onSubmit() {
    var slaStatus = g_form.getValue('u_sla_status');
    var state = g_form.getValue('state');
    
    // Check if incident is being resolved (6) or closed (7) while SLA is Breached
    if (slaStatus === 'Breached' && (state === '6' || state === '7')) {
        var justification = g_form.getValue('u_justification').trim();
        var reason = g_form.getValue('u_breach_reason');
        
        var hasError = false;
        
        if (!reason) {
            g_form.showFieldMsg('u_breach_reason', 'Breach Reason is mandatory for breached SLAs.', 'error');
            hasError = true;
        }
        
        if (!justification) {
            g_form.showFieldMsg('u_justification', 'A detailed justification is mandatory for breached SLAs.', 'error');
            hasError = true;
        } else if (justification.length < 20) {
            g_form.showFieldMsg('u_justification', 'Justification must be at least 20 characters. Current length: ' + justification.length, 'error');
            hasError = true;
        }
        
        if (hasError) {
            // Display alert banner at the top of the form
            g_form.addErrorMessage('Submission aborted: Please correct the mandatory SLA Breach justification fields.');
            return false; // Blocks form submission
        }
    }
    return true;
}`
  },
  {
    path: 'serviceNow/virtual_agent/sla_breach_va_topic.json',
    filename: 'sla_breach_va_topic.json',
    category: 'Virtual Agent',
    language: 'json',
    description: 'The ServiceNow Virtual Agent Topic design schema. Configures the conversation nodes (greeting, incident list, SLA time remaining check, prompt for acknowledgement, breach reason select list, and justification comment input) syncing the collected inputs back to the incident.',
    code: `{
  "topic_id": "sla_breach_awareness_and_justification",
  "name": "SLA Breach Awareness & Justification",
  "description": "Engages agents when their SLAs are at risk or breached, guides them through acknowledgement, and collects justification reasons.",
  "roles": ["itil"],
  "design_canvas": {
    "nodes": {
      "start": {
        "id": "node_start",
        "type": "StartNode",
        "next": "node_greet"
      },
      "node_greet": {
        "id": "node_greet",
        "type": "BotResponseText",
        "message": "Hello, I am your IT Service Management Assistant. I am monitoring active SLAs nearing breach status.",
        "next": "node_get_incidents"
      },
      "node_get_incidents": {
        "id": "node_get_incidents",
        "type": "ScriptNode",
        "script": "var gr = new GlideRecord('incident'); gr.addQuery('assigned_to', gs.getUserID()); gr.addQuery('u_sla_status', 'IN', 'At Risk,Breached'); gr.query(); ...",
        "next": "node_prompt_incident"
      },
      "node_prompt_incident": {
        "id": "node_prompt_incident",
        "type": "UserInputChoice",
        "prompt": "You have the following incidents with active SLA warnings. Please select one to address:",
        "choices_script": "return x_snc_sla_breach.getAtRiskIncidentsForUser();",
        "next": "node_display_incident_details"
      },
      "node_display_incident_details": {
        "id": "node_display_incident_details",
        "type": "BotResponseCard",
        "card_title": "Incident: {u_selected_incident.number}",
        "card_fields": [
          "Short Description: {u_selected_incident.short_description}",
          "SLA Status: {u_selected_incident.u_sla_status}",
          "Priority: {u_selected_incident.priority}"
        ],
        "next": "node_check_breach_state"
      },
      "node_check_breach_state": {
        "id": "node_check_breach_state",
        "type": "DecisionNode",
        "branches": [
          {
            "condition": "{u_selected_incident.u_sla_status} == 'At Risk'",
            "next": "node_at_risk_acknowledge"
          },
          {
            "condition": "{u_selected_incident.u_sla_status} == 'Breached'",
            "next": "node_breached_reason_select"
          }
        ]
      },
      "node_at_risk_acknowledge": {
        "id": "node_at_risk_acknowledge",
        "type": "UserInputBoolean",
        "prompt": "This incident is AT RISK of breaching in less than 30 minutes. Do you acknowledge this warning and confirm you are actively working on it?",
        "next": "node_handle_at_risk_ack"
      },
      "node_handle_at_risk_ack": {
        "id": "node_handle_at_risk_ack",
        "type": "ScriptNode",
        "script": "var inc = new GlideRecord('incident'); if(inc.get(vaInputs.u_selected_incident)){ inc.u_acknowledged = vaInputs.node_at_risk_acknowledge; inc.work_notes = 'Agent acknowledged At Risk SLA warning via Virtual Agent.'; inc.update(); }",
        "next": "node_thank_and_close"
      },
      "node_breached_reason_select": {
        "id": "node_breached_reason_select",
        "type": "UserInputChoice",
        "prompt": "This SLA has BREACHED. Please select the primary reason for this breach:",
        "choices": [
          "Technical Complexity / Unexpected Obstacles",
          "Awaiting Vendor Support (3rd Party)",
          "Awaiting Customer Response / Feedback",
          "Staffing Shortage / High Queue Volume",
          "Incorrect Initial Assignment Group"
        ],
        "next": "node_breached_justification_input"
      },
      "node_breached_justification_input": {
        "id": "node_breached_justification_input",
        "type": "UserInputText",
        "prompt": "Please enter a detailed justification. Include why the deadline was missed, and the immediate plan to resolve the issue (minimum 20 characters):",
        "validation_script": "return input.length >= 20;",
        "next": "node_save_breach_details"
      },
      "node_save_breach_details": {
        "id": "node_save_breach_details",
        "type": "ScriptNode",
        "script": "var inc = new GlideRecord('incident'); if(inc.get(vaInputs.u_selected_incident)){ inc.u_breach_reason = vaInputs.node_breached_reason_select; inc.u_justification = vaInputs.node_breached_justification_input; inc.u_acknowledged = true; inc.work_notes = 'Breach justification collected via Virtual Agent. Reason: ' + vaInputs.node_breached_reason_select; inc.update(); }",
        "next": "node_thank_and_close"
      },
      "node_thank_and_close": {
        "id": "node_thank_and_close",
        "type": "BotResponseText",
        "message": "Thank you. Your responses have been written directly to the Incident record. Good luck with the resolution!",
        "next": "end"
      },
      "end": {
        "id": "node_end",
        "type": "EndNode"
      }
    }
  }
}`
  },
  {
    path: 'serviceNow/notifications/sla_at_risk_email.html',
    filename: 'sla_at_risk_email.html',
    category: 'Notifications',
    language: 'html',
    description: 'Email HTML template sent directly to the assigned technician when their task SLA breaches 75%. Features warning banners and links to launch the Virtual Agent conversation.',
    code: `<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #333333; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 6px; overflow: hidden; }
        .header { background-color: #ff9900; color: white; padding: 20px; text-align: center; }
        .content { padding: 25px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #293e40; color: white !important; text-decoration: none; border-radius: 4px; font-weight: bold; margin-top: 15px; }
        .footer { background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 11px; color: #777; border-top: 1px solid #e0e0e0; }
        .details-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        .details-table th, .details-table td { padding: 10px; border-bottom: 1px solid #eeeeee; text-align: left; }
        .details-table th { color: #555; width: 35%; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2 style="margin:0;">⚠️ SLA WARNING: \${number} is AT RISK</h2>
        </div>
        <div class="content">
            <p>Hi <strong>\${assigned_to}</strong>,</p>
            <p>This is an automated notification from the <strong>SLA Breach Awareness System</strong>. The SLA on your assigned incident is nearing breach threshold (currently at <strong>75% elapsed</strong>) and requires your immediate attention.</p>
            
            <table class="details-table">
                <tr><th>Incident Number</th><td>\${number}</td></tr>
                <tr><th>Short Description</th><td>\${short_description}</td></tr>
                <tr><th>Priority</th><td>\${priority}</td></tr>
                <tr><th>Time Remaining</th><td><strong>\${sla.time_left}</strong></td></tr>
            </table>
            
            <p style="margin-top:20px;">Please acknowledge this warning and confirm your active troubleshooting by initiating a quick Virtual Agent conversation:</p>
            <center>
                <a href="\${gs.getProperty('glue.va.base_url')}&topic=sla_breach_awareness_and_justification&sys_id=\${sys_id}" class="button">Acknowledge in Virtual Agent</a>
            </center>
        </div>
        <div class="footer">
            ServiceNow SLA Breach Awareness & Justification System • Academic Project 2026
        </div>
    </div>
</body>
</html>`
  },
  {
    path: 'serviceNow/notifications/sla_breach_email.html',
    filename: 'sla_breach_email.html',
    category: 'Notifications',
    language: 'html',
    description: 'High-priority escalation notification HTML template dispatched to the Assignment Group Manager upon 100% SLA breach. Details the incident and outlines compliance requirements.',
    code: `<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #333333; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 6px; overflow: hidden; }
        .header { background-color: #e51c23; color: white; padding: 20px; text-align: center; }
        .content { padding: 25px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #293e40; color: white !important; text-decoration: none; border-radius: 4px; font-weight: bold; margin-top: 15px; }
        .footer { background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 11px; color: #777; border-top: 1px solid #e0e0e0; }
        .details-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        .details-table th, .details-table td { padding: 10px; border-bottom: 1px solid #eeeeee; text-align: left; }
        .details-table th { color: #555; width: 35%; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2 style="margin:0;">🚨 SLA BREACH ESCALATION: \${number}</h2>
        </div>
        <div class="content">
            <p>Dear <strong>\${assignment_group.manager.name}</strong>,</p>
            <p>You are receiving this escalation because incident <strong>\${number}</strong> assigned to your group <strong>\${assignment_group}</strong> has officially <strong>BREACHED</strong> its SLA commitment.</p>
            
            <table class="details-table">
                <tr><th>Incident Number</th><td>\${number}</td></tr>
                <tr><th>Assigned Technician</th><td>\${assigned_to}</td></tr>
                <tr><th>Short Description</th><td>\${short_description}</td></tr>
                <tr><th>Priority</th><td>\${priority}</td></tr>
                <tr><th>SLA Committed Time</th><td>\${sla.duration}</td></tr>
            </table>
            
            <p style="margin-top:20px;">The technician has been instructed to provide a formal justification for this breach via the Virtual Agent immediately. You can review the incident progress, the collected justification details, or re-assign the task by accessing the incident record:</p>
            <center>
                <a href="\${sys_id.getLink()}" class="button">Open Incident Record</a>
            </center>
        </div>
        <div class="footer">
            ServiceNow SLA Breach Awareness & Justification System • Academic Project 2026
        </div>
    </div>
</body>
</html>`
  },
  {
    path: 'serviceNow/flows/sla_monitoring_flow.xml',
    filename: 'sla_monitoring_flow.xml',
    category: 'Flow Designer',
    language: 'xml',
    description: 'XML representation of the primary Flow Designer metadata. This defines Flow 2 (Escalation Flow), binding SLA events, generating alerts, and triggering Virtual Agent integrations.',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<flow_designer_definition sys_id="f01902830e01293a">
    <name>SLA Breach Escalation & Virtual Agent Notification Flow</name>
    <trigger>
        <type>SLA Elapsed Percentage Event</type>
        <conditions>
            <condition field="task_type" operator="=" value="incident"/>
            <condition field="percentage" operator="&gt;=" value="75"/>
            <condition field="stage" operator="=" value="in_progress"/>
        </conditions>
    </trigger>
    <actions>
        <!-- Step 1: Log escalation start -->
        <action name="log_escalation_event" order="1">
            <message>Flow started: Initiating SLA Escalation procedures for task {trigger.task}</message>
        </action>
        
        <!-- Step 2: Query Incident details -->
        <action name="lookup_record" order="2">
            <table_name>incident</table_name>
            <sys_id>{trigger.task}</sys_id>
        </action>
        
        <!-- Step 3: Trigger At Risk email notification -->
        <action name="send_email" order="3">
            <to>{lookup_record.assigned_to}</to>
            <subject>SLA WARNING: {lookup_record.number} is At Risk!</subject>
            <template_sys_id>sla_at_risk_email</template_sys_id>
        </action>
        
        <!-- Step 4: Launch Virtual Agent Topic Session -->
        <action name="trigger_virtual_agent_conversation" order="4">
            <recipient>{lookup_record.assigned_to}</recipient>
            <topic_sys_id>sla_breach_awareness_and_justification</topic_sys_id>
            <context_variables>
                <variable name="sys_id">{lookup_record.sys_id}</variable>
                <variable name="number">{lookup_record.number}</variable>
            </context_variables>
        </action>
        
        <!-- Step 5: Start a 15-minute SLA timer to monitor check-back -->
        <action name="wait_for_condition" order="5">
            <condition field="u_acknowledged" operator="=" value="true"/>
            <timeout_duration>15 minutes</timeout_duration>
        </action>
        
        <!-- Step 6: Trigger escalations if unresolved and unacknowledged -->
        <action name="if_condition" order="6">
            <conditions>
                <condition field="wait_for_condition.timed_out" operator="=" value="true"/>
            </conditions>
            <true_branch>
                <action name="send_sms_alert" order="7">
                    <recipient>{lookup_record.assigned_to}</recipient>
                    <body_text>URGENT: Incident {lookup_record.number} SLA is at 90% and you have not acknowledged via Virtual Agent!</body_text>
                </action>
            </true_branch>
        </action>
    </actions>
</flow_designer_definition>`
  }
];
