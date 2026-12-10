// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Write revision blocked reply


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

const st = $json.state; const D = $('Decide').first().json;
return [{ json: { subject: reSubj(D.mail), html: wrap('<p>I could not apply that change safely to #' + esc(st.article.approval_code) + ', because the fact-checker found problems in the revised text:</p><ul>' + st.problems.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul><p>The previous version is unchanged and still waiting for your approval. You can reply with CHANGES: and a different instruction.</p>') } }];
