// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Ask researcher

const M = { research: 'google/gemini-4-hydrogen', fact: 'google/gemini-3.1-pro-preview', opus: 'anthropic/claude-opus-5.5', flash: 'google/gemini-3.8-flash' };
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
const RULES = $('Settings').first().json.rules;
const s0 = $('Settings').first().json;
const saved = JSON.parse($input.first().json.data || '[]');
const idBy = {}; saved.forEach(function (r) { idBy[r.url] = r.id; });
const checked = $('Check links and authors').first().json.checked;
const cutoff = Date.parse(new Date(Date.now() - 15 * 864e5).toISOString().slice(0, 10) + 'T00:00:00Z');
const pool = checked.filter(function (c) { const t = Date.parse(c.published_at || ''); return c.ok && idBy[c.url] && (c.kind === 'reference' || (t && t >= cutoff)); }).map(function (c) { return { id: idBy[c.url], author: c.author_name, title: c.title, url: c.url, date: String(c.published_at || '').slice(0, 10), kind: c.kind, ref_id: c.ref_id || null, excerpt: c.excerpt }; });
const st = {
  settings: { mode: s0.mode, topic: s0.topic, code: s0.code, since: s0.since, today: s0.today }, pool: pool,
  thoughts: JSON.parse($('Get live thoughts').first().json.data || '[]'),
  predictions: JSON.parse($('Get open predictions').first().json.data || '[]'),
  report: checked.map(function (c) { return { url: c.url, author: c.author_name, title: c.title, ok: c.ok, status: c.link_status, author_on_page: c.author_on_page, kind: c.kind, date: c.published_at || null }; }),
  runs: [cost('web_search', $('Web search (Gemini Flash)').first().json)], attempt: 1
};
const sys = RULES + '\n\nYou are the research lead. Choose what this article should be about, using only the verified sources below.';
const OWN = s0.own_thought || '';
const user = 'MODE: ' + s0.mode + (s0.topic ? '\nURGENT TOPIC: ' + s0.topic : '') + (OWN ? '\n\nAUTHOR\'S OWN THOUGHT (the article is built on this; other voices are optional support):\n' + OWN : '') + '\n\nVERIFIED SOURCES (every link was opened and checked, all published in the last 15 days):\n' + srcBlock(pool, 1500) +
  '\n\nAUTHOR THOUGHTS (id: text):\n' + (st.thoughts.map(function (t) { return t.id + ': ' + t.body; }).join('\n') || '(none)') +
  '\n\nAUTHOR OPEN PREDICTIONS (id: made_on: claim):\n' + (st.predictions.map(function (p) { return p.id + ': ' + p.made_on + ': ' + p.claim; }).join('\n') || '(none)') +
  '\n\nPick the strongest 3 to 6 sources, at most ONE per person (never two pieces by the same author), favouring a mix of different voices and sources with concrete data and strong stories, for one positive, future-looking article on AI in HR Tech. Pick thoughts of the author that fit. If a source shows one of their open predictions came true, list it in called_it. Return JSON only: {"enough": true|false, "reason": "...", "theme": "...", "angle": "...", "hook": "the opening hook idea, from a source fact", "picks": ["source ids"], "thought_ids": ["ids"], "called_it": [{"prediction_id": "...", "source_id": "...", "why": "..."}], "outline": ["..."]}. ' + (OWN ? 'Because the article is built on the author\'s own thought, set enough=true; pick only the 0 to 4 sources that genuinely connect to their thought (none is fine).' : (s0.mode === 'urgent' ? 'Set enough=false only if not even 1 source is really about this topic or AI in HR.' : 'Set enough=false if fewer than 2 sources from 2 different people are really about AI in HR or HR tech.')) + ' Also add "report": [{"source_id": "...", "said": "one or two sentences: what this voice said that relates to the topic, or that it does not address it"}] covering every verified source, for a research report to the author.';
return [{ json: { state: st, req: ask(M.research, sys, user, { response_format: { type: 'json_object' } }) } }];
