/**
 * Name: Enforce SLA Justification on Resolve
 * Table: Incident [incident]
 * Active: True
 * When: Before / Update
 * Condition: (current.state.changesTo(6) || current.state.changesTo(7)) && current.u_sla_status == 'Breached'
 */
(function executeRule(current, previous /*null when async*/) {
    if (JSUtil.nil(current.u_justification) || JSUtil.nil(current.u_breach_reason)) {
        gs.addErrorMessage('SLA Breach System: This incident breached its SLA. You MUST select a Breach Reason and write a detailed Justification before resolving this record.');
        current.setAbortAction(true);
    } else if (current.u_justification.toString().trim().length < 20) {
        gs.addErrorMessage('SLA Breach System: The Justification provided is too short. Please provide a detailed description (minimum 20 characters) explaining the root cause and mitigation steps.');
        current.setAbortAction(true);
    } else {
        current.u_acknowledged = true;
        gs.info('SLA Breach System: SLA justification accepted for ' + current.number);
    }
})(current, previous);
