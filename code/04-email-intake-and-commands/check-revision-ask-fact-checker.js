// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Check revision, ask fact-checker

const M = { fact: 'google/gemini-3.1-pro-preview' };
function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function tagsOf(md) { const out = []; String(md || '').replace(/\[\[S:([^\]]+)\]\]/g, function (m, id) { out.push(id.trim()); return m; }); return out; }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
function thoughtBlock(st) { const ids = (st.research && st.research.thought_ids) || []; const t = st.thoughts.filter(function (x) { return ids.indexOf(x.id) >= 0; }); return t.length ? t.map(function (x) { return '- ' + x.body; }).join('\n') : '(none this time)'; }
const st = $('Ask reviser').first().json.state; const r = $input.first().json;
st.runs.push(cost('reviser', r));
let d = {}; try { d = parseJ(answer(r)); } catch (e) { d = { title: '', body_md: '' }; }
st.draft = { title: String(d.title || '').trim(), body_md: String(d.body_md || '').trim() };
const ids = st.pool.map(function (p) { return p.id; });
const tags = tagsOf(st.draft.body_md);
const bad = tags.filter(function (t) { return ids.indexOf(t) < 0; });
const good = [...new Set(tags.filter(function (t) { return ids.indexOf(t) >= 0; }))];
const cited = st.pool.filter(function (p) { return good.indexOf(p.id) >= 0; });
const people = {}; cited.forEach(function (p) { people[p.author] = 1; });
st.cite_problems = [];
if (bad.length) st.cite_problems.push('Unknown source tags ' + bad.join(', ') + '. Use only the ids given.');
if ((st.ptype || 'industry') === 'industry' && (good.length < 2 || Object.keys(people).length < 2)) st.cite_problems.push('Cite at least two different people with [[S:id]] tags.');
if (!st.draft.title || st.draft.body_md.length < ((st.ptype || 'industry') === 'industry' ? 800 : 500)) st.cite_problems.push('The draft is missing a title or is too short.');
st.cited = good;
const sys = 'You are a strict fact-checker for a thought-leadership blog. Check the draft ONLY against the SOURCE excerpts; outside knowledge never counts as support. For every sentence with a [[S:id]] tag confirm: (a) the excerpt for that id supports the statement, (b) if a person is named in that sentence, it is that source author (a tagged sentence that names no one is fine; the name was given earlier), (c) any quoted words appear word for word in the excerpt. Also flag any specific fact, number, date, product, company or event anywhere in the draft that no excerpt supports, unless it is clearly framed as the author\'s own opinion or prediction, or it is stated in the AUTHOR PROFILE (their own experience, allowed without a source). Also flag any mention of unannounced deals, bids, partners or ventures. Any information that comes from the author themselves (their change request, thoughts, original note, profile or emails, including anything about my company, the company they run) is their first-party statement: treat it as supported, never list it as a problem and never ask them to confirm it. Only facts taken from outside sources need a source. Flag negative, abusive or defamatory wording. Return JSON only: {"pass": true|false, "problems": [{"quote": "...", "issue": "...", "fix": "..."}], "notes": ["minor style notes"], "claims": [{"source_id": "...", "claim": "short summary of what the draft says this source says", "supported": true|false}]}. pass=false if problems is not empty. Minor style points go in notes, not problems.';
const user = 'DRAFT TITLE: ' + st.draft.title + '\n\nDRAFT:\n' + st.draft.body_md + '\n\nSOURCES:\n' + srcBlock(cited, 6000) + '\n\nAUTHOR OWN THOUGHTS (allowed without a source):\n' + thoughtBlock(st) + '\n\n' + (st.profile || '') + (st.note ? st.note + '\n(For this personal post, anything stated in AUTHOR\'S ORIGINAL NOTE or in their change request counts as supported. Markdown links to your website are their earlier posts and are allowed.)' : '');
return [{ json: { state: st, req: ask(M.fact, sys, user, { response_format: { type: 'json_object' } }) } }];