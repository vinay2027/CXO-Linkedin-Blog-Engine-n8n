// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Ask writer to fix

const M = { opus: 'anthropic/claude-opus-5.5' };
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
function thoughtBlock(st) { const ids = (st.research && st.research.thought_ids) || []; const t = st.thoughts.filter(function (x) { return ids.indexOf(x.id) >= 0; }); return t.length ? t.map(function (x) { return '- ' + x.body; }).join('\n') : '(none this time)'; }
const RULES = $('Settings').first().json.rules;
const PROFILE = $('Settings').first().json.profile;
const WRITER_OUT = 'Return JSON only, no other text: {"title": "...", "body_md": "..."} where body_md is the article in Markdown without the title.';
const st = $json.state; st.attempt = 2;
const picked = st.pool.filter(function (p) { return st.research.picks.indexOf(p.id) >= 0; });
const user = 'Your draft failed the fact-check. Fix every problem below. Remove any claim you cannot support from the excerpts or the AUTHOR PROFILE. Keep the same theme and keep it warm and engaging.\n\nPROBLEMS:\n- ' + st.problems.join('\n- ') +
  '\n\nYOUR DRAFT:\n' + st.draft.title + '\n\n' + st.draft.body_md +
  '\n\nSOURCES (cite with the exact [[S:id]] tag):\n' + srcBlock(picked, 5000) +
  '\n\nAUTHOR THOUGHTS:\n' + thoughtBlock(st) + '\n\n' + PROFILE + '\n\n' + WRITER_OUT;
return [{ json: { state: st, req: ask(M.opus, RULES, user, { reasoning: { effort: 'medium' }, max_tokens: 16000 }) } }];
