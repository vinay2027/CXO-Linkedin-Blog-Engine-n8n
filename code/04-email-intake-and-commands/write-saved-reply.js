// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Write saved reply


function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function render(md, pool, style) { const by = {}; pool.forEach(function (p) { by[p.id] = p; });
  let out = String(md).replace(/\s*\[\[S:([^\]]+)\]\]/g, function (m, id) { const p = by[id.trim()]; if (!p) return ''; return style === 'li' ? ' (' + p.author + ': ' + p.url + ')' : ' ([' + p.author + '](' + p.url + '))'; });
  return out.replace(/( \([^()]*\([^()]*\)\)| \([^()]*: [^()\s]+\))(\1)+/g, '$1'); }
function inline(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>'); }
function mdHtml(md) { const out = []; let list = false;
  String(md).split(/\n/).forEach(function (l) { const t = l.trim();
    if (/^[-*] /.test(t)) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + inline(t.slice(2)) + '</li>'); return; }
    if (list) { out.push('</ul>'); list = false; }
    if (!t) return; const h = t.match(/^(#{1,4}) (.*)$/);
    if (h) out.push('<h' + (h[1].length + 1) + '>' + inline(h[2]) + '</h' + (h[1].length + 1) + '>'); else out.push('<p>' + inline(t) + '</p>'); });
  if (list) out.push('</ul>'); return out.join('\n'); }
function sourcesMd(pool, ids) { return pool.filter(function (p) { return ids.indexOf(p.id) >= 0; }).map(function (p) { return '- ' + p.author + ', "' + p.title + '"' + (p.date ? ' (' + p.date + ')' : '') + ': [' + p.url + '](' + p.url + ')'; }).join('\n'); }
function reSubj(n) { return '[Blog-Engine] Re: ' + String(n.subject || '').replace(/^\s*((re|fw|fwd)\s*:\s*)+/i, '').replace(/\[Blog-Engine\]\s*/i, '').trim(); }
function wrap(inner) { return '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px">' + inner + '</div>'; }

const D = $('Decide').first().json;
const exp = new Date(Date.now() + 122 * 864e5).toISOString().slice(0, 10);
let h = '<p>Saved for your next articles:</p>';
if (D.thoughts.length) h += '<p><b>Thoughts</b> (each is used until ' + exp + ', then deleted for good):</p><ul>' + D.thoughts.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
if (D.refs.length) h += '<p><b>Links</b> (each is opened and checked before it is used):</p><ul>' + D.refs.map(function (r) { return '<li><a href="' + esc(r.url) + '">' + esc(r.url) + '</a>' + (r.note ? ' - ' + esc(r.note) : '') + '</li>'; }).join('') + '</ul>';
return [{ json: { subject: reSubj(D.mail), html: wrap(h) } }];
