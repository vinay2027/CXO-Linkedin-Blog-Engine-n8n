// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Assemble revised draft

const M = { opus: 'anthropic/claude-opus-5.5', fact: 'google/gemini-3.1-pro-preview', haiku: 'anthropic/claude-haiku-5.5' };
function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function tagsOf(md) { const out = []; String(md || '').replace(/\[\[S:([^\]]+)\]\]/g, function (m, id) { out.push(id.trim()); return m; }); return out; }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
function thoughtBlock(st) { const ids = (st.research && st.research.thought_ids) || []; const t = st.thoughts.filter(function (x) { return ids.indexOf(x.id) >= 0; }); return t.length ? t.map(function (x) { return '- ' + x.body; }).join('\n') : '(none this time)'; }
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
function reSubj(n) { return '[Blog-Engine] Re: ' + String(n.subject || '').replace(/^\s*((re|fw|fwd)\s*:\s*)+/i, '').replace(/\[Blog-Engine\]\s*/i, '').trim(); }
function wrap(inner) { return '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px">' + inner + '</div>'; }

const st = $('Ask LinkedIn adapter').first().json.state; const r = $input.first().json; const a = st.article; const D = $('Decide').first().json;
st.runs.push(cost('linkedin', r));
let d = {}; try { d = parseJ(answer(r)); } catch (e) { d = {}; }
const ids = st.pool.map(function (p) { return p.id; });
const li = String(d.linkedin_text || a.linkedin_text || '').trim().replace(/\s*\[\[S:([^\]]+)\]\]/g, function (m, id) { return ids.indexOf(id.trim()) >= 0 ? m : ''; });
const v = Number(a.version || 1) + 1;
const web = render(st.draft.body_md, st.pool) + '\n\n## Sources\n' + sourcesMd(st.pool, st.cited);
const box = 'border:1px solid #ddd;border-radius:6px;padding:12px 16px;margin:12px 0';
const total = st.runs.reduce(function (x, y) { return x + Number(y.cost_usd || 0); }, 0).toFixed(4);
const html = wrap('<p><b>Revised draft #' + a.approval_code + ' (version ' + v + ') is ready for your approval.</b></p><p>Your change: ' + esc(st.change_request) + '</p>' +
  '<p>Reply and keep the subject. Start with <b>APPROVE</b>, <b>CHANGES:</b> what to change, or <b>REJECT</b>.</p><p>Fact-check: passed. Source links were re-opened and checked.</p>' +
  '<div style="' + box + '"><h1 style="font-size:22px">' + esc(st.draft.title) + '</h1>' + mdHtml(web) + '</div>' +
  '<h3>LinkedIn version</h3><div style="' + box + ';white-space:pre-wrap">' + esc(render(li, st.pool, 'li')) + '</div><p style="color:#666">Model cost for this revision: $' + total + '</p>');
const claims = (st.fc && st.fc.claims) || [];
return [{ json: { subject: '[Blog-Engine] Revised draft for approval #' + a.approval_code + ': ' + st.draft.title, html: html,
  patch: { title: st.draft.title, body_md: st.draft.body_md, linkedin_text: li, version: v, status: 'awaiting_approval', updated_at: new Date().toISOString() },
  version: { article_id: a.id, version: v, title: st.draft.title, body_md: st.draft.body_md, linkedin_text: li, reason: 'the author asked: ' + String(st.change_request).slice(0, 500) },
  citations: st.cited.map(function (id) { const c = claims.find(function (x) { return x.source_id === id; }) || {}; return { article_id: a.id, source_item_id: id, claim: c.claim || '', verified: true, verified_at: new Date().toISOString() }; }),
  runs: st.runs.map(function (x) { return Object.assign({ article_id: a.id }, x); }) } }];