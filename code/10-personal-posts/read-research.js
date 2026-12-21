// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Read research

function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
const st = $('Ask researcher').first().json.state; const r = $input.first().json; const S = st.settings;
st.runs.push(cost('researcher', r));
let d = {}; try { d = parseJ(answer(r)); } catch (e) { d = { check: ['The researcher answer could not be read: ' + e.message] }; }
const byId = {}; st.pool.forEach(function (p) { byId[p.id] = p; });
const used = {};
const keep = function (ids, kind, max) { return (ids || []).filter(function (x) { const p = byId[x]; if (!p || (kind && p.kind !== kind)) return false; const who = String(p.author || '').toLowerCase().trim() + '|' + p.kind; if (kind === 'voice' && used[who]) return false; used[who] = 1; return true; }).slice(0, max); };
const person = keep(d.person_ids, 'person', 2), voices = keep(d.voice_ids, 'voice', 4), books = keep(d.book_ids, 'book', 2);
const refs = st.pool.filter(function (p) { return p.kind === 'reference'; }).map(function (p) { return p.id; });
const keys = {}; st.past.forEach(function (p) { keys[p.key] = p; });
d.history_keys = (d.history_keys || []).filter(function (k) { return keys[k]; }).slice(0, 2);
d.picks = person.concat(voices, books, refs);
d.person_ids = person; d.voice_ids = voices; d.book_ids = books;
st.research = d;
return [{ json: { state: st } }];
