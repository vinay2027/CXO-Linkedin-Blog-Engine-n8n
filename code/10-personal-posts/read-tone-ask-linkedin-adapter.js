// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Read tone, ask LinkedIn adapter

const M = { research: 'google/gemini-4-hydrogen', fact: 'google/gemini-3.1-pro-preview', opus: 'anthropic/claude-opus-5.5', flash: 'google/gemini-3.8-flash' };
function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function tagsOf(md) { const out = []; String(md || '').replace(/\[\[S:([^\]]+)\]\]/g, function (m, id) { out.push(id.trim()); return m; }); return out; }
function ptagsOf(md) { const out = []; String(md || '').replace(/\[\[P:([^\]]+)\]\]/g, function (m, id) { out.push(id.trim()); return m; }); return out; }
const C = $('Build context').first().json;
const st = $('Ask tone editor').first().json.state; const r = $input.first().json; const S = st.settings;
// Tone editing now happens in the final humanizer pass (2026-12-21 cost cut); no separate tone model call.
if (r && r.choices) st.runs.push(cost('tone', r));
let d = null; try { d = parseJ(answer(r)); } catch (e) { d = null; }
const sig = function (md) { return [...new Set(tagsOf(md))].sort().join(',') + '|' + [...new Set(ptagsOf(md))].sort().join(','); };
if (d && d.body_md && sig(d.body_md) === sig(st.draft.body_md)) { st.draft = { title: String(d.title || st.draft.title).trim(), body_md: String(d.body_md).trim() }; st.tone_note = 'Tone polish applied.'; }
else { st.tone_note = (r && r.choices) ? 'Tone polish skipped (it changed the citations), the fact-checked draft is used as is.' : ''; }
const cited = st.pool.filter(function (p) { return st.cited.indexOf(p.id) >= 0; });
const HASH = S.post_type === 'learning'
  ? 'HASHTAGS: give 3 to 5 hashtags for leaders and CHROs reading a personal leadership lesson. Mix one or two broad tags (for example #Leadership, #LeadershipDevelopment, #CEO, #CHRO, #FutureOfWork) with one to three tags for this learning (for example #Gratitude, #LifelongLearning, #Mentorship, #GrowthMindset, #EmotionalIntelligence). CamelCase. Never #my company, never a person name, never invented tags.'
  : 'HASHTAGS: give 3 to 5 hashtags for leaders and CHROs reading a book review. Include #BookReview or #LeadershipBooks, plus one or two broad tags (for example #Leadership, #CHRO, #FutureOfWork) and one or two tags for the book\'s theme. CamelCase. Never #my company, never a person name or book title, never invented tags.';
const sys = C.rules + '\n\n' + C.profile + '\n\nTASK 1: Write the LinkedIn post version of this ' + (S.post_type === 'learning' ? 'personal learning post' : 'book review') + ' for the author to post themselves. 150 to 260 words, first person, warm and sincere, paragraphs of 1 to 2 lines. Open with a scroll-stopping first line taken from the article (never a question opener). Keep the gratitude. ' + (S.post_type === 'learning' ? 'Name the person they thanks at most twice and include the core value by name. ' : 'Name the book and its author early; the author at most twice. ') + 'Any other cited person only once, with the full name exactly as given in CITED SOURCES, followed by their [[S:id]] tag. No facts beyond the article. No emojis. End with a question that invites readers to share their own. Do NOT put hashtags in linkedin_text.\n\n' + HASH +
  '\n\nTASK 2: List every statement in the article that the author should double-check before approving: anything said about ' + (S.post_type === 'learning' ? 'the person' : 'the book or its author') + ' that came from a web source, every line that links to one of their past posts, and anything you think they may remember differently. Short, plain bullets.\n\nReturn JSON only: {"linkedin_text": "...", "hashtags": ["#Leadership", "..."], "check_facts": ["..."]}';
const user = 'ARTICLE:\n' + st.draft.title + '\n\n' + st.draft.body_md + '\n\nCITED SOURCES:\n' + cited.map(function (p) { return '[[S:' + p.id + ']] ' + p.kind + ' | ' + p.author + ' | ' + p.title; }).join('\n');
return [{ json: { state: st, req: ask(M.opus, sys, user, { reasoning: { effort: 'low' }, max_tokens: 8000 }) } }];
