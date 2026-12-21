// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Write plain reply

function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function reSubj(n) { return '[Blog-Engine] Re: ' + String(n.subject || '').replace(/^\s*((re|fw|fwd)\s*:\s*)+/i, '').replace(/\[Blog-Engine\]\s*/i, '').replace(/\bR-\d+\b:?\s*/gi, '').trim(); }
const D = $('Decide').first().json;
const paras = String(D.note || '').split(/\n{2,}/).map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
const help = D.intent === 'status' || D.statusHtml ? '' : '<p style="color:#666;font-size:12px">Write to me in plain words. Keyword commands still work: reply to a draft with APPROVE, CHANGES: ..., or REJECT; PUBLISH on the final images email; STATUS for all open requests.</p>';
return [{ json: { subject: reSubj(D.mail), html: '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px">' + paras + (D.statusHtml || '') + help + '</div>' } }];
