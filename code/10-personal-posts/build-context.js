// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Build context

// Loads the author's memory: profile, house rules for this post type, their standing rules, core values, recent posts and past posts.
const S = $('Settings').first().json;
const P = function (n) { try { return JSON.parse($(n).first().json.data || '[]'); } catch (e) { return []; } };
const notes = P('Get memory'), past = P('Get past posts'), recent = P('Get recent articles');
const of = function (k) { return notes.filter(function (x) { return x.kind === k && (!x.post_type || x.post_type === S.post_type); }); };
const profile = 'AUTHOR PROFILE (their own experience; facts you may use as given, without a tag; never stretch or add to them):\n' + of('profile').map(function (x) { return '- ' + x.body; }).join('\n');
const house = (of('house_rule')[0] || {}).body || '';
if (!house) throw new Error('No house rules found in memory_notes for ' + S.post_type);
const standing = of('standing_rule');
const values = of('core_value');
const rules = house + (standing.length ? '\n\nAUTHOR STANDING RULES (they gave these over time; they win over the rules above when they conflict):\n' + standing.map(function (x) { return '- ' + x.body; }).join('\n') : '');
const T = (function () { try { return $('Called by intake').first().json || {}; } catch (e) { return {}; } })();
const INSTR = String(T.instructions || '').trim().slice(0, 3000);
const IDEA = String(S.input || '').replace(/\s+/g, ' ').trim().length < 600;
const rulesFinal = rules + (INSTR ? '\n\nAUTHOR\'S INSTRUCTIONS FOR THIS POST (their own words; follow them exactly; they override the style rules above, but never the no-invention, tone and privacy rules):\n' + INSTR : '') + (IDEA ? '\n\nAUTHOR SENT A SHORT IDEA, NOT A FULL WRITE-UP. Build the full post around their idea: develop it into their first-person reflection using the verified research, their profile, the core values and their past posts. Never invent personal events, conversations, dates, numbers or anecdotes they did not give. Where a personal moment would help, write it as reflection or belief (I keep coming back to..., I believe...) instead of a made-up story; the approval email will invite them to add a real moment.' : '');
const coreValues = 'CORE VALUES (your company values; use the exact name):\n' + values.map(function (x) { return '- ' + x.body; }).join('\n');
const pastList = past.map(function (p, i) { return { key: 'P' + (i + 1), id: p.id, title: p.title, url: p.url, date: p.published_at, category: p.category, excerpt: p.excerpt }; });
const recentHooks = recent.map(function (a) { return '- [' + a.post_type + '] ' + a.title + ' | opening: ' + String(a.linkedin_text || '').split('\n')[0].slice(0, 160); }).join('\n');
const memoryNote = 'YOUR RECENT POSTS (keep the same voice; do not reuse their hooks, openings or titles):\n' + (recentHooks || '(none yet)');
return [{ json: { rules: rulesFinal, instructions: INSTR, idea_mode: IDEA, request_id: String(T.request_id || ''), profile: profile, core_values: coreValues, memory: memoryNote, past: pastList, standing_count: standing.length } }];
