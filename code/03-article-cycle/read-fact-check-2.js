// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Read fact-check 2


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

const st = $('Check citations, ask fact-checker 2').first().json.state; const r = $input.first().json;
st.runs.push(cost('fact_checker', r));
let fc = {}; try { fc = parseJ(answer(r)); } catch (e) { fc = { pass: false, problems: [{ issue: 'Fact-checker answer could not be read: ' + e.message }] }; }
st.fc = fc;
st.problems = st.cite_problems.concat((fc.problems || []).map(function (p) { return (p.quote ? '"' + p.quote + '": ' : '') + (p.issue || '') + (p.fix ? ' Fix: ' + p.fix : ''); }));
st.passed = fc.pass === true && st.problems.length === 0;
return [{ json: { state: st, passed: st.passed } }];
