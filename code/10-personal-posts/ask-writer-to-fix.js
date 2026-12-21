// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Ask writer to fix

const M = { research: 'google/gemini-4-hydrogen', fact: 'google/gemini-3.1-pro-preview', opus: 'anthropic/claude-opus-5.5', flash: 'google/gemini-3.8-flash' };
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + String(p.kind || '').toUpperCase() + ' source | ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
function pastBlock(list) { return list.map(function (p) { return '[[P:' + p.key + ']] ' + String(p.date || '').slice(0, 10) + ' | ' + p.title + ' | ' + (p.category || '') + ' | ' + p.url + ' | ' + String(p.excerpt || '').replace(/\s+/g, ' ').slice(0, 220); }).join('\n'); }
const WRITER_OUT = 'Return JSON only, no other text: {"title": "...", "body_md": "..."} where body_md is the article in Markdown without the title.';
const C = $('Build context').first().json;
const st = $json.state; st.attempt = 2; const S = st.settings;
const picked = st.pool.filter(function (p) { return st.research.picks.indexOf(p.id) >= 0; });
const hist = st.past.filter(function (p) { return st.research.history_keys.indexOf(p.key) >= 0; });
const user = 'Your draft failed the fact-check. Fix every problem below. Remove anything you cannot support from AUTHOR\'S NOTE, the excerpts, the past posts or the AUTHOR PROFILE. Keep the same warmth and shape.\n\nPROBLEMS:\n- ' + st.problems.join('\n- ') +
  '\n\nYOUR DRAFT:\n' + st.draft.title + '\n\n' + st.draft.body_md + '\n\nAUTHOR\'S NOTE:\n' + S.input +
  '\n\nSOURCES (cite with the exact [[S:id]] tag):\n' + (srcBlock(picked, 5000) || '(none)') + '\n\nPAST POSTS (tag with [[P:key]]):\n' + (pastBlock(hist) || '(none)') + '\n\n' + C.core_values + '\n\n' + C.profile + '\n\n' + WRITER_OUT;
return [{ json: { state: st, req: ask(M.opus, C.rules, user, { reasoning: { effort: 'medium' }, max_tokens: 16000 }) } }];
