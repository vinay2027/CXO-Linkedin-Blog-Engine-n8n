// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Read LinkedIn, ask vision tracker

const M = { research: 'google/gemini-4-hydrogen', fact: 'google/gemini-3.1-pro-preview', opus: 'anthropic/claude-opus-5.5', flash: 'google/gemini-3.8-flash' };
function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
const st = $('Read humanizer').first().json.state; const r = $input.first().json; const S = st.settings;
st.runs.push(cost('linkedin', r));
let d = {}; try { d = parseJ(answer(r)); } catch (e) { d = {}; }
const ids = st.pool.map(function (p) { return p.id; });
let li = String(d.linkedin_text || '').trim();
li = li.replace(/\s*\[\[S:([^\]]+)\]\]/g, function (m, id) { return ids.indexOf(id.trim()) >= 0 ? m : ''; }).replace(/\s*\[\[P:[^\]]+\]\]/g, '');
li = li.replace(/(\n\s*(#[A-Za-z][A-Za-z0-9_]*\s*)+)+\s*$/, '').trim();
st.linkedin = li;
const hs = (Array.isArray(d.hashtags) ? d.hashtags : []).map(function (h) { return '#' + String(h || '').replace(/^#+/, '').replace(/[^A-Za-z0-9_]/g, ''); }).filter(function (h) { return h.length > 2 && !/yourcompany/i.test(h); });
st.hashtags = [...new Set(hs)].slice(0, 5);
(S.post_type === 'learning' ? ['#Leadership', '#Gratitude', '#CHRO'] : ['#BookReview', '#Leadership', '#CHRO']).forEach(function (h) { if (st.hashtags.length < 3 && st.hashtags.indexOf(h) < 0) st.hashtags.push(h); });
st.check_facts = (Array.isArray(d.check_facts) ? d.check_facts : []).map(String).filter(Boolean).slice(0, 10);
const sys = 'List the author\'s own forward-looking predictions in this post: statements in their voice about what will happen in the future of work, leadership or AI. Do not include anything attributed to a source, and do not include personal intentions (like "I will read more"). At most 3, each one short sentence. Often there are none. Return JSON only: {"predictions": [{"claim": "..."}]}';
return [{ json: { state: st, req: ask(M.flash, sys, st.draft.title + '\n\n' + st.draft.body_md, { response_format: { type: 'json_object' } }) } }];
