/**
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
        incidentGr.u_sla_status = 'Breached';
        incidentGr.u_risk_level = 'Critical';
        incidentGr.u_acknowledged = false;
        incidentGr.work_notes = "SLA BREACH ALERT: The SLA '" + current.sla.name + "' has breached. A mandatory Virtual Agent session has been initiated for the assigned agent to provide justification.";
        gs.eventQueue('x_snc_sla_breach.sla_breached_manager_alert', incidentGr, incidentGr.assignment_group.manager, current.sys_id);
        incidentGr.update();
    }
})(current, previous);
