// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Assemble draft and email

function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function render(md, pool, past, style) { const by = {}; pool.forEach(function (p) { by[p.id] = p; }); const pk = {}; past.forEach(function (p) { pk[p.key] = p; });
  md = String(md || '').replace(/\[([^\[\]]+)\]\s*\[\[S:([^\]]+)\]\]/g, function (m, t, id) { const p = by[id.trim()]; if (!p) return t; return style === 'li' ? t + ' [[S:' + id.trim() + ']]' : '[' + t + '](' + p.url + ')'; });
  let out = String(md).replace(/\s*\[\[S:([^\]]+)\]\]/g, function (m, id) { const p = by[id.trim()]; if (!p) return ''; return style === 'li' ? ' (' + p.author + ': ' + p.url + ')' : ' ([' + p.author + '](' + p.url + '))'; });
  out = out.replace(/\s*\[\[P:([^\]]+)\]\]/g, function (m, k) { const p = pk[k.trim()]; if (!p) return ''; return style === 'li' ? '' : ' ([my earlier post](' + p.url + '))'; });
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
function reportHtml(st) { if (!st.report.length) return '<p>No web pages were found or checked.</p>'; return '<table style="border-collapse:collapse;font-size:12px">' + st.report.map(function (c) { return '<tr><td style="padding:2px 6px">' + (c.ok ? '&#10003;' : '&#10007;') + '</td><td style="padding:2px 6px">' + esc(c.kind) + '</td><td style="padding:2px 6px">' + esc(c.author) + '</td><td style="padding:2px 6px"><a href="' + esc(c.url) + '">' + esc(String(c.title).slice(0, 90)) + '</a></td><td style="padding:2px 6px;color:#666">' + (c.ok ? 'verified' : (c.status >= 200 && c.status < 300 ? (c.author_on_page === false ? 'name not on page' : 'page too short') : 'did not load (' + c.status + ')')) + '</td></tr>'; }).join('') + '</table>'; }
function totalCost(st) { return st.runs.reduce(function (a, r) { return a + Number(r.cost_usd || 0); }, 0).toFixed(4); }

const st = $('Read LinkedIn, ask vision tracker').first().json.state; const r = $input.first().json; const S = st.settings; const d0 = st.research;
st.runs.push(cost('vision', r));
let d = {}; try { d = parseJ(answer(r)); } catch (e) { d = {}; }
st.new_predictions = (d.predictions || []).map(function (p) { return { claim: String(p.claim || '').trim() }; }).filter(function (p) { return p.claim; }).slice(0, 3);
const srcList = sourcesMd(st.pool, st.cited);
const web = render(st.draft.body_md, st.pool, st.past) + (srcList ? '\n\n## Sources\n' + srcList : '');
const li = render(st.linkedin, st.pool, st.past, 'li');
const hist = st.past.filter(function (p) { return st.history.indexOf(p.key) >= 0; });
const label = S.post_type === 'learning' ? 'Personal learning' : 'Book review';
const notes = ((st.fc && st.fc.notes) || []).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
const box = 'border:1px solid #ddd;border-radius:6px;padding:12px 16px;margin:12px 0';
const found = S.post_type === 'learning'
  ? '<p>About ' + esc(S.person) + ': ' + (d0.person_ids.length ? d0.person_ids.length + ' verified public page(s) used.' : '<b>no verified public page found</b>, so the post says only what you wrote about them.') + ' Similar voices cited: ' + st.pool.filter(function (p) { return p.kind === 'voice' && st.cited.indexOf(p.id) >= 0; }).length + '. Core value: <b>' + esc(d0.core_value || 'none picked') + '</b>.</p>'
  : '<p>Book: ' + esc(S.book) + (S.author ? ' by ' + esc(S.author) : '') + '. ' + (d0.book_ids.length ? 'Book details verified on ' + d0.book_ids.length + ' page(s): ' + esc(JSON.stringify(d0.book || {})) : '<b>No book page could be verified</b>, so no year or publisher is stated.') + '</p>';
const checks = (st.check_facts || []).concat((d0.check || []).map(function (x) { return 'Research note: ' + x; }));
const checkBlock = '<div style="border:2px solid #4a7bd0;border-radius:6px;padding:12px 16px;margin:12px 0;background:#f4f8fe"><h3 style="margin-top:0">Check these facts</h3><p>Please confirm these before you approve. To fix one, reply <b>CHANGES:</b> and say what to change.</p><ul>' +
  (checks.length ? checks.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') : '<li>Nothing special to check.</li>') + '</ul>' +
  (hist.length ? '<p><b>From your history</b> (lines that link to your earlier posts):</p><ul>' + hist.map(function (p) { return '<li><a href="' + esc(p.url) + '">' + esc(p.title) + '</a> (' + esc(String(p.date || '').slice(0, 10)) + ')</li>'; }).join('') + '</ul>' : '') + '</div>';
const html = '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px">' +
  '<p><b>' + label + ' draft #' + S.code + ' is ready for your approval.</b></p>' +
  '<p>Reply to this email and keep the subject. Start your reply with one of:<br><b>APPROVE</b><br><b>CHANGES:</b> what to change<br><b>REJECT</b></p>' +
  '<p style="color:#666">After APPROVE you get 3 image options. It is published to LinkedIn and the Thoughts section of your website only after you reply PUBLISH to the final images email.</p>' +
  '<p>Fact-check: passed' + (st.attempt === 2 ? ' on the second try' : ' first time') + '. ' + esc(st.tone_note) + '</p>' + found +
  (notes ? '<p>Fact-checker notes:</p><ul>' + notes + '</ul>' : '') + checkBlock +
  '<div style="' + box + '"><h1 style="font-size:22px">' + esc(st.draft.title) + '</h1>' + mdHtml(web) + '</div>' +
  '<h3>LinkedIn version</h3><div style="' + box + ';white-space:pre-wrap">' + esc(li) + '</div>' +
  (st.new_predictions.length ? '<h3>Predictions logged for the Called it tracker</h3><ul>' + st.new_predictions.map(function (p) { return '<li>' + esc(p.claim) + '</li>'; }).join('') + '</ul>' : '') +
  '<h3>Everything the researcher checked</h3>' + reportHtml(st) +
  '<p style="color:#666">Model cost for this draft: $' + totalCost(st) + '</p></div>';
const pkS = {}; st.past.forEach(function (p) { pkS[p.key] = p; });
const bodyStore = String(st.draft.body_md).replace(/\s*\[\[P:([^\]]+)\]\]/g, function (m, k) { const p = pkS[k.trim()]; return p ? ' ([my earlier post](' + p.url + '))' : ''; });
const liStore = String(st.linkedin || '').replace(/\s*\[\[P:[^\]]+\]\]/g, '');
st.draft.body_md = bodyStore; st.linkedin = liStore;
const meta = { core_value: d0.core_value || null, person: S.person || null, book: S.post_type === 'book_review' ? Object.assign({ title: S.book, author: S.author }, d0.book || {}) : null, history: hist.map(function (p) { return { key: p.key, id: p.id, title: p.title, url: p.url }; }), check_facts: checks };
return [{ json: { state: st, subject: '[Blog-Engine] ' + label + ' draft for approval #' + S.code + ': ' + st.draft.title, html: html,
  article: { approval_code: S.code, status: 'awaiting_approval', urgent: false, title: st.draft.title, body_md: st.draft.body_md, linkedin_text: st.linkedin, post_type: S.post_type, input_text: S.input, subject: S.subject, meta: meta, wix_category: 'Thoughts', hashtags: st.hashtags || [] } } }];