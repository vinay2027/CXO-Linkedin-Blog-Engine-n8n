// Workflow: Blog-Engine · 12 Request watchdog + daily digest
// Node: Write daily digest

function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
let c = {}; try { c = JSON.parse($input.first().json.data || '{}'); } catch (e) { c = {}; }
const open = c.open_requests || [];
if (!open.length) return [];
const label = { received: 'received', working: 'working on it', waiting_on_author: 'waiting for your answer', draft_sent: 'draft sent, waiting for your APPROVE or CHANGES' };
const li = open.map(function (r) { return '<li><b>R-' + r.id + '</b> ' + esc(r.summary || r.action || '') + ' : <i>' + esc(label[r.state] || r.state) + '</i>' + (r.approval_code ? ' (draft #' + esc(r.approval_code) + (r.title ? ', ' + esc(r.title) : '') + ')' : '') + '</li>'; }).join('');
const html = '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px"><p>Good morning. Here is everything open in your blog engine.</p><ul>' + li + '</ul><p style="color:#666;font-size:12px">Reply in plain words to act on any of these, for example: retry R-3, or drop R-5.</p></div>';
return [{ json: { subject: '[Blog-Engine] Daily digest: ' + open.length + ' open', html: html } }];
