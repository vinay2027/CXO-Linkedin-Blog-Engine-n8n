// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Read research

function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
const st = $('Ask researcher').first().json.state; const r = $input.first().json;
st.runs.push(cost('researcher', r));
let d = {}; try { d = parseJ(answer(r)); } catch (e) { d = { enough: false, reason: 'Researcher answer could not be read: ' + e.message }; }
const ids = st.pool.map(function (p) { return p.id; });
const usedBy = {}; d.picks = (d.picks || []).filter(function (x) { const p = st.pool.find(function (q) { return q.id === x; }); if (!p) return false; const who = String(p.author || '').toLowerCase().trim(); if (usedBy[who]) return false; usedBy[who] = 1; return true; });
d.thought_ids = (d.thought_ids || []).filter(function (x) { return st.thoughts.some(function (t) { return t.id === x; }); });
d.called_it = (d.called_it || []).filter(function (c) { return d.picks.indexOf(c.source_id) >= 0 && st.predictions.some(function (p) { return p.id === c.prediction_id; }); });
const people = {}; st.pool.filter(function (p) { return d.picks.indexOf(p.id) >= 0; }).forEach(function (p) { people[p.author] = 1; });
const s0 = $('Settings').first().json;
const OWN = s0.own_thought || '';
if (OWN) { st.thoughts.unshift({ id: 'own', body: 'MY OWN THOUGHT (the spine of this article, in my words): ' + OWN }); d.thought_ids = ['own'].concat(d.thought_ids || []); }
st.request_id = s0.request_id || ''; st.instructions = s0.instructions || ''; st.want_report = !!s0.want_report;
st.min_people = OWN ? 0 : (s0.mode === 'urgent' ? 1 : 2);
d.report = (d.report || []).filter(function (x) { return ids.indexOf(x.source_id) >= 0; });
st.research = d;
st.enough = OWN ? true : (d.enough === true && d.picks.length >= st.min_people && Object.keys(people).length >= st.min_people);
return [{ json: { state: st, ok: st.enough } }];
