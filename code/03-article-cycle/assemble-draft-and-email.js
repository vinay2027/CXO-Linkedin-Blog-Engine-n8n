// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Assemble draft and email

const M = { research: 'google/gemini-4-hydrogen', fact: 'google/gemini-3.1-pro-preview', opus: 'anthropic/claude-opus-5.5', flash: 'google/gemini-3.8-flash' };
function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function tagsOf(md) { const out = []; String(md || '').replace(/\[\[S:([^\]]+)\]\]/g, function (m, id) { out.push(id.trim()); return m; }); return out; }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
function thoughtBlock(st) { const ids = (st.research && st.research.thought_ids) || []; const t = st.thoughts.filter(function (x) { return ids.indexOf(x.id) >= 0; }); return t.length ? t.map(function (x) { return '- ' + x.body; }).join('\n') : '(none this time)'; }
function calledBlock(st) { const c = (st.research && st.research.called_it) || []; if (!c.length) return '(none)'; return c.map(function (x) { const p = st.predictions.find(function (q) { return q.id === x.prediction_id; }) || {}; return '- the author predicted on ' + p.made_on + ' in their article "' + ((p.articles && p.articles.title) || '') + '": ' + p.claim + '. Evidence: [[S:' + x.source_id + ']] (' + x.why + ')'; }).join('\n'); }
const RULES = [
 "You write for the author, an HR Tech and AI thought leader. House rules:",
 "1. Topic: AI in HR and HR technology, focused on enterprise vendors and real products that exist today.",
 "2. Tone: always positive, optimistic and future-looking. Never negative, sarcastic, abusive or defamatory about any person, company or product. Frame any disagreement constructively.",
 "3. Style: engaging, professional, short and pointed. 600 to 900 words. Short paragraphs, 2 to 4 subheadings using ##, no filler, no hype words such as game-changer or revolutionize. Invite readers to explore the cited work.",
 "4. No hallucination: use ONLY facts found in the SOURCE excerpts given to you. Never invent facts, numbers, dates, quotes, product names, job titles or events. If unsure, leave it out.",
 "5. Credit: whenever you use an idea or fact from a source, name the author in that sentence and put the tag [[S:<id>]] right after the sentence, using the exact id given. Only quote words that appear verbatim in the excerpt.",
 "6. The author's own thoughts and predictions are written in first person (I believe..., My bet is...) and need no tag. Use only the thoughts given to you.",
 "7. No images, no emojis, no hashtags in the article."
].join('\n');
const WRITER_OUT = 'Return JSON only, no other text: {"title": "...", "body_md": "..."} where body_md is the article in Markdown without the title.';

function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function render(md, pool, style) { const by = {}; pool.forEach(function (p) { by[p.id] = p; });
  md = String(md || '').replace(/\[([^\[\]]+)\]\s*\[\[S:([^\]]+)\]\]/g, function (m, t, id) { const p = by[id.trim()]; if (!p) return t; return style === 'li' ? t + ' [[S:' + id.trim() + ']]' : '[' + t + '](' + p.url + ')'; });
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
function reportHtml(st) { return '<table style="border-collapse:collapse;font-size:12px">' + st.report.map(function (c) { return '<tr><td style="padding:2px 6px">' + (c.ok ? '&#10003;' : '&#10007;') + '</td><td style="padding:2px 6px">' + esc(c.author) + '</td><td style="padding:2px 6px"><a href="' + esc(c.url) + '">' + esc(String(c.title).slice(0, 90)) + '</a></td><td style="padding:2px 6px;color:#666">' + (c.ok ? 'verified' : (c.status >= 200 && c.status < 300 ? (c.author_on_page === false ? 'author not on page' : 'page too short') : 'did not load (' + c.status + ')')) + '</td></tr>'; }).join('') + '</table>'; }
function totalCost(st) { return st.runs.reduce(function (a, r) { return a + Number(r.cost_usd || 0); }, 0).toFixed(4); }

const st = $('Read LinkedIn, ask vision tracker').first().json.state; const r = $input.first().json;
st.runs.push(cost('vision', r));
let d = {}; try { d = parseJ(answer(r)); } catch (e) { d = {}; }
st.new_predictions = (d.predictions || []).map(function (p) { return { claim: String(p.claim || '').trim() }; }).filter(function (p) { return p.claim; }).slice(0, 5);
const s0 = st.settings;
const web = render(st.draft.body_md, st.pool) + '\n\n## Sources\n' + sourcesMd(st.pool, st.cited);
const li = render(st.linkedin, st.pool, 'li');
const notes = ((st.fc && st.fc.notes) || []).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
const box = 'border:1px solid #ddd;border-radius:6px;padding:12px 16px;margin:12px 0';
const html = '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px">' +
  '<p><b>Draft #' + s0.code + ' is ready for your approval.</b>' + (s0.mode === 'urgent' ? ' (urgent request)' : '') + '</p>' +
  '<p>Reply to this email and keep the subject. Start your reply with one of:<br><b>APPROVE</b><br><b>CHANGES:</b> what to change<br><b>REJECT</b></p>' +
  '<p style="color:#666">Approving marks it approved. Publishing to your website and LinkedIn is switched on in phase 2.</p>' +
  '<p>Fact-check: passed' + (st.attempt === 2 ? ' on the second try' : ' first time') + '. ' + esc(st.tone_note) + ' Every source link below was opened and checked.</p>' +
  (notes ? '<p>Fact-checker notes:</p><ul>' + notes + '</ul>' : '') +
  '<div style="' + box + '"><h1 style="font-size:22px">' + esc(st.draft.title) + '</h1>' + mdHtml(web) + '</div>' +
  '<h3>LinkedIn version</h3><div style="' + box + ';white-space:pre-wrap">' + esc(li) + '</div>' +
  (st.new_predictions.length ? '<h3>Predictions logged for the Called it tracker</h3><ul>' + st.new_predictions.map(function (p) { return '<li>' + esc(p.claim) + '</li>'; }).join('') + '</ul>' : '') +
  '<h3>Everything the researcher checked</h3>' + reportHtml(st) +
  '<p style="color:#666">Model cost for this draft: $' + totalCost(st) + '</p></div>';
return [{ json: { state: st, subject: '[Blog-Engine] Draft for approval #' + s0.code + ': ' + st.draft.title, html: html,
  article: { approval_code: s0.code, status: 'awaiting_approval', urgent: s0.mode === 'urgent', title: st.draft.title, body_md: st.draft.body_md, linkedin_text: st.linkedin } } }];