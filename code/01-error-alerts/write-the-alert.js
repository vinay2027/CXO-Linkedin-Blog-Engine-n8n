// Workflow: Blog-Engine · 01 Error alerts
// Node: Write the alert

const d = $input.first().json || {};
const wf = d.workflow || {}, ex = d.execution || {}, tr = d.trigger || {};
const err = ex.error || tr.error || {};
const esc = x => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const when = new Date().toLocaleString('en-CA', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' });
const step = ex.lastNodeExecuted || (err.node && err.node.name) || 'unknown step';
const link = ex.url || '';
const html = '<div style="font-family:Arial,sans-serif;font-size:14px"><p><b>' + esc(wf.name || 'A Blog-Engine flow') + '</b> failed at ' + esc(when) + '.</p><p><b>Step:</b> ' + esc(step) + '<br><b>What n8n said:</b> ' + esc(err.message || err.description || 'no message').slice(0, 600) + '</p>' + (link ? '<p><a href="' + esc(link) + '">Open it in n8n</a></p>' : '') + '<p>Nothing was published. Open the failed execution in n8n to see the details.</p></div>';
return [{ json: { subject: '[Blog-Engine] ALERT: ' + (wf.name || 'a flow') + ' failed', html } }];
