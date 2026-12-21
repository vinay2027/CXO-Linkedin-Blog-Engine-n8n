// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Read fact-check 2

function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
const CHECK_NODE = 'Check citations, ask fact-checker 2';
const st = $(CHECK_NODE).first().json.state; const r = $input.first().json;
st.runs.push(cost('fact_checker', r));
let fc = {}; try { fc = parseJ(answer(r)); } catch (e) { fc = { pass: false, problems: [{ issue: 'Fact-checker answer could not be read: ' + e.message }] }; }
st.fc = fc;
st.problems = st.cite_problems.concat((fc.problems || []).map(function (p) { return (p.quote ? '"' + p.quote + '": ' : '') + (p.issue || '') + (p.fix ? ' Fix: ' + p.fix : ''); }));
st.passed = fc.pass === true && st.problems.length === 0;
return [{ json: { state: st, passed: st.passed } }];
