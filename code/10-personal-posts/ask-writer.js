// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Ask writer

const M = { research: 'google/gemini-4-hydrogen', fact: 'google/gemini-3.1-pro-preview', opus: 'anthropic/claude-opus-5.5', flash: 'google/gemini-3.8-flash' };
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + String(p.kind || '').toUpperCase() + ' source | ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
function pastBlock(list) { return list.map(function (p) { return '[[P:' + p.key + ']] ' + String(p.date || '').slice(0, 10) + ' | ' + p.title + ' | ' + (p.category || '') + ' | ' + p.url + ' | ' + String(p.excerpt || '').replace(/\s+/g, ' ').slice(0, 220); }).join('\n'); }
const WRITER_OUT = 'Return JSON only, no other text: {"title": "...", "body_md": "..."} where body_md is the article in Markdown without the title.';
const C = $('Build context').first().json;
const st = $json.state; const d = st.research; const S = st.settings;
const picked = st.pool.filter(function (p) { return d.picks.indexOf(p.id) >= 0; });
const hist = st.past.filter(function (p) { return d.history_keys.indexOf(p.key) >= 0; });
const head = S.post_type === 'learning' ? 'PERSON AUTHOR THANKS: ' + S.person + (d.person_ids.length ? '' : ' (no verified public page found: say only what the author wrote about them)') + '\nCORE VALUE TO USE: ' + (d.core_value || '(pick one from CORE VALUES)') + (d.value_why ? ' (' + d.value_why + ')' : '')
  : 'BOOK: ' + S.book + (S.author ? ' by ' + S.author : '') + '\nVERIFIED BOOK FACTS: ' + JSON.stringify(d.book || {}) + (d.book_ids.length ? '' : ' (no book page verified: do not state year or publisher)') + '\nCORE VALUE (optional): ' + (d.core_value || '(none)');
const user = head + '\nANGLE: ' + (d.angle || '') + '\nHOOK IDEA: ' + (d.hook || '') + '\nOUTLINE:\n- ' + (d.outline || []).join('\n- ') +
  '\n\nAUTHOR\'S NOTE (their own words; the heart of this post):\n' + S.input +
  '\n\nSOURCES (cite with the exact [[S:id]] tag):\n' + (srcBlock(picked, 5000) || '(none)') +
  '\n\nPAST POSTS you may link (tag with the exact [[P:key]]):\n' + (pastBlock(hist) || '(none)') +
  '\n\n' + C.core_values + '\n\n' + C.memory + '\n\n' + C.profile + '\n\nWrite the post now. ' + WRITER_OUT;
return [{ json: { state: st, req: ask(M.opus, C.rules, user, { reasoning: { effort: 'medium' }, max_tokens: 16000 }) } }];
