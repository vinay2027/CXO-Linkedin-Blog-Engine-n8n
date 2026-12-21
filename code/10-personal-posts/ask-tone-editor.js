// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Ask tone editor

const M = { research: 'google/gemini-4-hydrogen', fact: 'google/gemini-3.1-pro-preview', opus: 'anthropic/claude-opus-5.5', flash: 'google/gemini-3.8-flash' };
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
const WRITER_OUT = 'Return JSON only, no other text: {"title": "...", "body_md": "..."} where body_md is the article in Markdown without the title.';
const C = $('Build context').first().json;
const st = $json.state; const S = st.settings;
const sys = C.rules + '\n\n' + C.profile + '\n\nYou are the tone editor for this ' + (S.post_type === 'learning' ? 'personal learning' : 'book review') + ' post. Make it warm, sincere and readable on LinkedIn, in the author\'s own first-person voice, grateful and never preachy. Remove every banned word, phrase and dash (rule 10). Keep the hook strong. ' + (S.post_type === 'book_review' ? 'Keep the author\'s own wording and opinions; only smooth the flow. ' : '') + 'Do not add any new facts, names, numbers, quotes or events. Keep every [[S:id]] and [[P:key]] tag exactly as written and next to the same statement. ' + WRITER_OUT;
return [{ json: { state: st, req: ask(M.opus, sys, st.draft.title + '\n\n' + st.draft.body_md, { reasoning: { effort: 'medium' }, max_tokens: 16000 }) } }];
