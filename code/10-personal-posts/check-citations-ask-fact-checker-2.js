// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Check citations, ask fact-checker 2

const M = { research: 'google/gemini-4-hydrogen', fact: 'google/gemini-3.1-pro-preview', opus: 'anthropic/claude-opus-5.5', flash: 'google/gemini-3.8-flash' };
function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function tagsOf(md) { const out = []; String(md || '').replace(/\[\[S:([^\]]+)\]\]/g, function (m, id) { out.push(id.trim()); return m; }); return out; }
function ptagsOf(md) { const out = []; String(md || '').replace(/\[\[P:([^\]]+)\]\]/g, function (m, id) { out.push(id.trim()); return m; }); return out; }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + String(p.kind || '').toUpperCase() + ' source | ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
function pastBlock(list) { return list.map(function (p) { return '[[P:' + p.key + ']] ' + String(p.date || '').slice(0, 10) + ' | ' + p.title + ' | ' + (p.category || '') + ' | ' + p.url + ' | ' + String(p.excerpt || '').replace(/\s+/g, ' ').slice(0, 220); }).join('\n'); }
const WRITER_NODE = 'Ask writer to fix';
// Used twice: after the writer (WRITER_NODE='Ask writer') and after the fix (WRITER_NODE='Ask writer to fix').
const C = $('Build context').first().json;
const st = $(WRITER_NODE).first().json.state; const r = $input.first().json; const S = st.settings;
st.runs.push(cost(WRITER_NODE === 'Ask writer' ? 'writer' : 'writer_fix', r));
let d = {}; try { d = parseJ(answer(r)); } catch (e) { d = { title: '', body_md: '' }; }
st.draft = { title: String(d.title || '').trim(), body_md: String(d.body_md || '').trim() };
const ids = st.pool.map(function (p) { return p.id; });
const keys = st.past.map(function (p) { return p.key; });
const tags = tagsOf(st.draft.body_md), ptags = ptagsOf(st.draft.body_md);
const bad = tags.filter(function (t) { return ids.indexOf(t) < 0; }).concat(ptags.filter(function (t) { return keys.indexOf(t) < 0; }));
st.cited = [...new Set(tags.filter(function (t) { return ids.indexOf(t) >= 0; }))];
st.history = [...new Set(ptags.filter(function (t) { return keys.indexOf(t) >= 0; }))];
const cited = st.pool.filter(function (p) { return st.cited.indexOf(p.id) >= 0; });
const voicesCited = cited.filter(function (p) { return p.kind === 'voice'; }).length;
st.cite_problems = [];
if (bad.length) st.cite_problems.push('Unknown tags ' + bad.join(', ') + '. Use only the ids and keys given.');
if (S.post_type === 'learning' && st.research.voice_ids.length && !voicesCited) st.cite_problems.push('Cite at least one VOICE source with its [[S:id]] tag: who else in the wider world sees it the same way.');
if (S.post_type === 'book_review' && st.research.book_ids.length && !cited.some(function (p) { return p.kind === 'book'; })) st.cite_problems.push('Cite the BOOK source with its [[S:id]] tag where the book details are given.');
if (!st.draft.title || st.draft.body_md.length < 600) st.cite_problems.push('The draft is missing a title or is too short.');
const hist = st.past.filter(function (p) { return st.history.indexOf(p.key) >= 0; });
const sys = 'You are a strict fact-checker for a personal blog post. Check the draft ONLY against: AUTHOR\'S NOTE (their own words, the main support for anything about their experience and what they say about the person or book), the SOURCE excerpts, the PAST POSTS excerpts and the AUTHOR PROFILE. Outside knowledge never counts as support. For every sentence with a [[S:id]] tag confirm the excerpt for that id supports it, any person named in that sentence is that source author or the person/book author the excerpt is about, and quoted words appear word for word in the excerpt or in AUTHOR\'S NOTE. For every [[P:key]] sentence confirm it only says what that past post title or excerpt says. Flag any specific fact, number, date, quote, place, event, job title or detail about the person, the book or the author that none of these support (first-person opinions and feelings framed as the author\'s own are fine). Flag invented dialogue. Flag any mention of unannounced deals, bids, partners or ventures. Flag negative, abusive or defamatory wording. Return JSON only: {"pass": true|false, "problems": [{"quote": "...", "issue": "...", "fix": "..."}], "notes": ["minor style notes"], "claims": [{"source_id": "...", "claim": "short summary of what the draft says this source says", "supported": true|false}]}. pass=false if problems is not empty.';
const user = 'DRAFT TITLE: ' + st.draft.title + '\n\nDRAFT:\n' + st.draft.body_md + '\n\nAUTHOR\'S NOTE:\n' + S.input + '\n\nSOURCES:\n' + (srcBlock(cited, 6000) || '(none)') + '\n\nPAST POSTS:\n' + (pastBlock(hist) || '(none)') + '\n\n' + C.profile + '\n\n' + C.core_values;
return [{ json: { state: st, req: ask(M.fact, sys, user, { response_format: { type: 'json_object' }, max_tokens: 20000 }) } }];
