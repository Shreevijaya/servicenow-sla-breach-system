/**
 * Name: Incident SLA At Risk Detector
 * Table: Task SLA [task_sla]
 * Active: True
 * When: Before / Update
 * Condition: current.percentage >= 75 && current.percentage < 100 && current.stage == 'in_progress' && current.task.sys_class_name == 'incident'
 */
(function executeRule(current, previous /*null when async*/) {
    var incidentGr = new GlideRecord('incident');
    if (incidentGr.get(current.task)) {
        if (incidentGr.u_sla_status != 'At Risk') {
            gs.info('SLA Breach System: SLA ' + current.sla.name + ' for ' + incidentGr.number + ' is AT RISK (' + Math.round(current.percentage) + '%)');
            incidentGr.u_sla_status = 'At Risk';
            incidentGr.u_risk_level = 'High';
            incidentGr.u_expected_resolution_time = current.planned_end_time;
            gs.eventQueue('x_snc_sla_breach.sla_at_risk', incidentGr, current.sys_id, incidentGr.assigned_to);
            incidentGr.update();
        }
    }
})(current, previous);
