// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Ask tone editor

const M = { opus: 'anthropic/claude-opus-5.5' };
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
const RULES = $('Settings').first().json.rules;
const PROFILE = $('Settings').first().json.profile;
const WRITER_OUT = 'Return JSON only, no other text: {"title": "...", "body_md": "..."} where body_md is the article in Markdown without the title.';
const st = $json.state;
const sys = RULES + '\n\n' + PROFILE + '\n\nYou are the tone editor. Make the draft warm, engaging and professional for enterprise CHROs on LinkedIn, in the author\'s operator voice (rule 10), and remove every word, phrase and dash banned in rule 13. Follow rule 3: a strong opening hook (rule 12), data used to build credibility, balanced visual, auditory and kinesthetic language, a peer-to-peer voice, and a closing question. If it reads dry or like a report, rewrite sentences to bring it to life. Do not add any new facts, names, numbers or quotes. Keep every [[S:id]] tag exactly as written and next to the same statement. ' + WRITER_OUT;
return [{ json: { state: st, req: ask(M.opus, sys, st.draft.title + '\n\n' + st.draft.body_md, { reasoning: { effort: 'medium' }, max_tokens: 16000 }) } }];
