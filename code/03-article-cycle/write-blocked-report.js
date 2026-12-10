// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Write blocked report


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
 "6. the author's own thoughts and predictions are written in first person (I believe..., My bet is...) and need no tag. Use only the thoughts given to you.",
 "7. No images, no emojis, no hashtags in the article."
].join('\n');
const WRITER_OUT = 'Return JSON only, no other text: {"title": "...", "body_md": "..."} where body_md is the article in Markdown without the title.';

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
function reportHtml(st) { return '<table style="border-collapse:collapse;font-size:12px">' + st.report.map(function (c) { return '<tr><td style="padding:2px 6px">' + (c.ok ? '&#10003;' : '&#10007;') + '</td><td style="padding:2px 6px">' + esc(c.author) + '</td><td style="padding:2px 6px"><a href="' + esc(c.url) + '">' + esc(String(c.title).slice(0, 90)) + '</a></td><td style="padding:2px 6px;color:#666">' + (c.ok ? 'verified' : (c.status >= 200 && c.status < 300 ? (c.author_on_page === false ? 'author not on page' : 'page too short') : 'did not load (' + c.status + ')')) + '</td></tr>'; }).join('') + '</table>'; }
function totalCost(st) { return st.runs.reduce(function (a, r) { return a + Number(r.cost_usd || 0); }, 0).toFixed(4); }

const st = $json.state; const s0 = st.settings;
const html = '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px"><p><b>This draft was blocked by the fact-checker</b> after two tries, so nothing was sent for approval.</p><p>Problems found:</p><ul>' + st.problems.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul><p>You can send an URGENT request with a topic to try again.</p><h3>Blocked draft (for reference only)</h3><div style="border:1px solid #ddd;padding:12px">' + mdHtml(render(st.draft.body_md, st.pool)) + '</div><h3>Sources checked</h3>' + reportHtml(st) + '<p style="color:#666">Model cost: $' + totalCost(st) + '</p></div>';
return [{ json: { subject: '[Blog-Engine] Draft blocked by fact-check #' + s0.code, html: html, article: { approval_code: s0.code, status: 'failed_verification', urgent: s0.mode === 'urgent', title: st.draft.title, body_md: st.draft.body_md } } }];
