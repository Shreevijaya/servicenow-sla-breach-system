/**
 * Type: onSubmit
 * Table: Incident
 * Active: True
 * Description: Validates justification field quality before form submission.
 */
function onSubmit() {
    var slaStatus = g_form.getValue('u_sla_status');
    var state = g_form.getValue('state');
    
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
            g_form.addErrorMessage('Submission aborted: Please correct the mandatory SLA Breach justification fields.');
            return false;
        }
    }
    return true;
}
