// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Read LinkedIn, ask vision tracker

function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
const st = $('Read tone, ask LinkedIn adapter').first().json.state; const r = $input.first().json;
st.runs.push(cost('linkedin', r));
let d = {}; try { d = parseJ(answer(r)); } catch (e) { d = {}; }
const ids = st.pool.map(function (p) { return p.id; });
let li = String(d.linkedin_text || '').trim();
li = li.replace(/\s*\[\[S:([^\]]+)\]\]/g, function (m, id) { return ids.indexOf(id.trim()) >= 0 ? m : ''; });
li = li.replace(/(\n\s*(#[A-Za-z][A-Za-z0-9_]*\s*)+)+\s*$/, '').trim();
st.linkedin = li;
const hs = (Array.isArray(d.hashtags) ? d.hashtags : []).map(function (h) { return '#' + String(h || '').replace(/^#+/, '').replace(/[^A-Za-z0-9_]/g, ''); }).filter(function (h) { return h.length > 2 && !/yourcompany/i.test(h); });
st.hashtags = [...new Set(hs)].slice(0, 5);
['#HRTech', '#FutureOfWork', '#CHRO'].forEach(function (h) { if (st.hashtags.length < 3 && st.hashtags.indexOf(h) < 0) st.hashtags.push(h); });
const sys = 'List the author\'s own forward-looking predictions in this article: statements in their voice about what will happen in the future. Do not include anything attributed to a source. At most 5, each one short sentence. Return JSON only: {"predictions": [{"claim": "..."}]}';
return [{ json: { state: st, req: { model: 'google/gemini-3.8-flash', messages: [{ role: 'system', content: sys }, { role: 'user', content: st.draft.title + '\n\n' + st.draft.body_md }], usage: { include: true }, response_format: { type: 'json_object' } } } }];
