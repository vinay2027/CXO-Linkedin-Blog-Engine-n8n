// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Ask writer

const M = { opus: 'anthropic/claude-opus-5.5' };
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
function thoughtBlock(st) { const ids = (st.research && st.research.thought_ids) || []; const t = st.thoughts.filter(function (x) { return ids.indexOf(x.id) >= 0; }); return t.length ? t.map(function (x) { return '- ' + x.body; }).join('\n') : '(none this time)'; }
function calledBlock(st) { const c = (st.research && st.research.called_it) || []; if (!c.length) return '(none)'; return c.map(function (x) { const p = st.predictions.find(function (q) { return q.id === x.prediction_id; }) || {}; return '- the author predicted on ' + p.made_on + ' in their article "' + ((p.articles && p.articles.title) || '') + '": ' + p.claim + '. Evidence: [[S:' + x.source_id + ']] (' + x.why + ')'; }).join('\n'); }
const RULES = $('Settings').first().json.rules;
const PROFILE = $('Settings').first().json.profile;
const WRITER_OUT = 'Return JSON only, no other text: {"title": "...", "body_md": "..."} where body_md is the article in Markdown without the title.';
const st = $json.state; const d = st.research;
const picked = st.pool.filter(function (p) { return d.picks.indexOf(p.id) >= 0; });
const user = 'THEME: ' + d.theme + '\nANGLE: ' + d.angle + '\nHOOK IDEA: ' + (d.hook || '(choose one from the sources)') + '\nOUTLINE:\n- ' + (d.outline || []).join('\n- ') +
  '\n\nSOURCES (cite with the exact [[S:id]] tag; one piece per person):\n' + srcBlock(picked, 5000) +
  '\n\nAUTHOR THOUGHTS to weave in, in first person:\n' + thoughtBlock(st) +
  '\n\nCALLED IT (mention proudly but briefly, crediting the author):\n' + calledBlock(st) +
  '\n\n' + PROFILE + '\n\nWrite the article now for enterprise CHROs. Pick one hook type from rule 12, use data for credibility, balanced visual, auditory and kinesthetic language, the author\'s operator voice (rule 10) and the anti-AI rules (rule 13). ' + WRITER_OUT;
return [{ json: { state: st, req: ask(M.opus, RULES, user, { reasoning: { effort: 'medium' }, max_tokens: 16000 }) } }];
