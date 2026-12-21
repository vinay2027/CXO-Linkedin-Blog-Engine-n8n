// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Ask researcher

const M = { research: 'google/gemini-4-hydrogen', fact: 'google/gemini-3.1-pro-preview', opus: 'anthropic/claude-opus-5.5', flash: 'google/gemini-3.8-flash' };
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + String(p.kind || '').toUpperCase() + ' source | ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
function pastBlock(list) { return list.map(function (p) { return '[[P:' + p.key + ']] ' + String(p.date || '').slice(0, 10) + ' | ' + p.title + ' | ' + (p.category || '') + ' | ' + p.url + ' | ' + String(p.excerpt || '').replace(/\s+/g, ' ').slice(0, 220); }).join('\n'); }
const S = $('Settings').first().json; const C = $('Build context').first().json;
const saved = JSON.parse($input.first().json.data || '[]');
const idBy = {}; saved.forEach(function (r) { idBy[r.url] = r.id; });
const checked = $('Check links and authors').first().json.checked;
const pool = checked.filter(function (c) { return c.ok && idBy[c.url]; }).map(function (c) { return { id: idBy[c.url], author: c.author_name, title: c.title, url: c.url, date: String(c.published_at || '').slice(0, 10), kind: c.kind, excerpt: c.excerpt }; });
const st = { settings: S, pool: pool, past: C.past,
  report: checked.map(function (c) { return { url: c.url, author: c.author_name, title: c.title, ok: c.ok, status: c.link_status, author_on_page: c.author_on_page, kind: c.kind }; }),
  runs: $('Web search (Gemini Flash)').all().map(function (i) { return cost('web_search', i.json); }), attempt: 1 };
const sys = C.rules + '\n\nYou are the research lead. Plan this post using only AUTHOR\'S NOTE, the verified sources and the lists below.';
let ask2 = '';
if (S.post_type === 'learning') {
  ask2 = 'Pick: up to 2 PERSON sources that really are about ' + S.person + ' (same person the author describes; skip any page about someone else with the same name); 2 to 4 VOICE sources by different people whose idea truly matches the author\'s learning (one per author); exactly one core value from CORE VALUES (exact name) that this learning strengthens; up to 2 PAST POSTS that truly connect (or none). Return JSON only: {"person_ids": ["source ids"], "person_found": true|false, "voice_ids": ["source ids"], "core_value": "exact name", "value_why": "one sentence", "history_keys": ["P keys"], "angle": "...", "hook": "the opening hook idea, from the author\'s note", "outline": ["..."], "check": ["anything in the author\'s note that is unclear or that you could not confirm"]}';
} else {
  ask2 = 'Pick: 1 or 2 BOOK sources that really are about this book by this author; the book facts that those excerpts state (leave a field empty if no excerpt states it); optionally one core value from CORE VALUES (exact name) only if it fits naturally; up to 2 PAST POSTS that truly connect (or none). Return JSON only: {"book_ids": ["source ids"], "book": {"title": "", "author": "", "year": "", "publisher": ""}, "core_value": "exact name or empty", "value_why": "", "history_keys": ["P keys"], "angle": "...", "hook": "the opening hook idea, from the author\'s own review", "outline": ["follow the author\'s own order"], "check": ["anything in the author\'s review that is unclear or that you could not confirm"]}';
}
const user = 'POST TYPE: ' + S.post_type + '\n' + (S.post_type === 'learning' ? 'PERSON: ' + S.person : 'BOOK: ' + S.book + (S.author ? ' by ' + S.author : '')) +
  '\n\nAUTHOR\'S NOTE (their own words):\n' + S.input +
  '\n\nVERIFIED SOURCES (every link was opened and checked):\n' + (srcBlock(pool, 1500) || '(none found)') +
  '\n\n' + C.core_values + '\n\nPAST POSTS (the author\'s own earlier posts):\n' + pastBlock(C.past) + '\n\n' + ask2;
return [{ json: { state: st, req: ask(M.research, sys, user, { response_format: { type: 'json_object' } }) } }];
