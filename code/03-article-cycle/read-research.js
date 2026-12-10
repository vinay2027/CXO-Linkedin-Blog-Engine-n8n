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
st.research = d;
st.enough = d.enough === true && d.picks.length >= 2 && Object.keys(people).length >= 2;
return [{ json: { state: st, ok: st.enough } }];
