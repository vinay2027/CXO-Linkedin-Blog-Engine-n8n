// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Write memory reply

function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function reSubj(n) { return '[Blog-Engine] Re: ' + String(n.subject || '').replace(/^\s*((re|fw|fwd)\s*:\s*)+/i, '').replace(/\[Blog-Engine\]\s*/i, '').trim(); }
const D = $('Decide').first().json; const P = $('Plan memory change').first().json;
let rows = []; try { rows = JSON.parse($input.first().json.data || '[]'); } catch (e) { rows = []; }
if (!Array.isArray(rows)) rows = [rows];
const KIND = { standing_rule: 'Standing rules (every post)', image_style: 'Image style', profile: 'About you (profile)', core_value: 'Core values (my company SUCCESS)' };
let html = '';
if (P.op === 'add') { const r = rows[0] || {}; html = r.no ? '<p>Saved as rule <b>' + r.no + '</b> (' + esc(KIND[r.kind] || r.kind) + '). Every new draft' + (r.kind === 'image_style' ? ' image' : '') + ' will follow it from now on:</p><blockquote>' + esc(r.body) + '</blockquote><p style="color:#666">Reply FORGET ' + r.no + ' to remove it. Reply RULES to see everything I remember.</p>' : '<p>Sorry, that rule could not be saved. Please try again.</p>'; }
else if (P.op === 'forget') { const r = rows[0]; html = r ? '<p>Done. I will no longer use item ' + r.no + ':</p><blockquote>' + esc(r.body) + '</blockquote>' : '<p>I found no active item number ' + esc(P.no) + '. Reply RULES to see the numbered list.</p>'; }
else { const by = {}; rows.forEach(function (r) { (by[r.kind] = by[r.kind] || []).push(r); });
  html = '<p>This is what I remember and use when writing posts and making images. Reply <b>RULE:</b> text to add a rule, <b>RULE image:</b> text for an image style rule, or <b>FORGET</b> and a number to remove one.</p>' +
    ['standing_rule', 'image_style', 'profile', 'core_value'].map(function (k) { const l = by[k] || []; return '<h3>' + esc(KIND[k]) + '</h3>' + (l.length ? '<ol>' + l.map(function (r) { return '<li value="' + r.no + '">' + esc(r.body) + '</li>'; }).join('') + '</ol>' : '<p style="color:#666">None yet.</p>'); }).join(''); }
return [{ json: { subject: reSubj(D.mail), html: '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px">' + html + '</div>' } }];
