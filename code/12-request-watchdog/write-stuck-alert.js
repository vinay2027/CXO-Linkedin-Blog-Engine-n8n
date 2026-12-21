// Workflow: Blog-Engine · 12 Request watchdog + daily digest
// Node: Write stuck alert

function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
let rows = []; try { rows = JSON.parse($input.first().json.data || '[]'); } catch (e) { rows = []; }
if (!Array.isArray(rows) || !rows.length) return [];
const li = rows.map(function (r) { return '<li><b>R-' + r.id + '</b> ' + esc(r.summary || r.action || '') + ' : still <i>' + esc(String(r.state).replace(/_/g, ' ')) + '</i> since ' + esc(new Date(r.created_at).toLocaleString('en-CA', { timeZone: 'America/New_York' })) + '</li>'; }).join('');
const html = '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px"><p><b>Heads up: ' + rows.length + ' request' + (rows.length > 1 ? 's are' : ' is') + ' taking longer than 30 minutes.</b> Something may have stopped. Reply to this email with what you want done, for example: retry R-' + rows[0].id + '.</p><ul>' + li + '</ul></div>';
return [{ json: { subject: '[Blog-Engine] Stuck: ' + rows.map(function (r) { return 'R-' + r.id; }).join(', '), html: html } }];
