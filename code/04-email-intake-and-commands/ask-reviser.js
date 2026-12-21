// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Ask reviser

const M = { opus: 'anthropic/claude-opus-5.5' };
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
function srcBlock(list, n) { return list.map(function (p) { return '[[S:' + p.id + ']] ' + p.author + ' | ' + p.title + ' | ' + (p.date || 'no date') + ' | ' + p.url + '\n' + String(p.excerpt || '').slice(0, n); }).join('\n\n'); }
// ===== EDIT ME: your voice. Keep this block identical in "Article cycle > Settings" and "Email intake > Ask reviser". =====
const AUTHOR = 'Your Name';
const AUTHOR_ROLE = 'founder and CEO of Your Company, an HR tech company';
const READER = 'enterprise CHROs and HR leaders at large companies';
const TOPIC = 'AI in HR and HR technology, focused on enterprise vendors and real products that exist today';
// ===== end of EDIT ME =====
const PROFILE = [
 "AUTHOR PROFILE (the author's own experience; public facts you may use as given, without a source tag; never stretch or add to them):",
 // EDIT ME: replace these lines with 5 to 15 short, PUBLIC facts about you. Keep unannounced deals, partners and plans OUT.
 "- " + AUTHOR + " is " + AUTHOR_ROLE + ".",
 "- (example) They led the launch of <a product or program> and can share what worked.",
 "- (example) Their belief: <one position you would defend on stage>."
].join('\n');
const RULES = [
 "You write for " + AUTHOR + ", " + AUTHOR_ROLE + ". House rules:",
 "1. Topic: " + TOPIC + ".",
 "2. Tone: always positive, optimistic and future-looking. Never negative, sarcastic, abusive or defamatory about any person, company or product. Frame any disagreement constructively.",
 "3. Style: this is read on LinkedIn, so it must be warm, engaging and professional, never dry or report-like. 600 to 900 words. Open with a strong hook in the first one or two lines. Back key points with concrete data from the sources (numbers, percentages, results) to build credibility. Balance VAK language: mix visual words (see, picture, clear), auditory words (hear, say, conversation) and kinesthetic words (feel, grasp, hands-on), so every reader connects. Write like a trusted peer: use you and we, paragraphs of 1 to 3 sentences, varied sentence length, 2 to 4 ## subheadings that pull the reader forward. End with a forward-looking takeaway and one question that invites comments.",
 "4. No hallucination: use ONLY facts found in the SOURCE excerpts, the AUTHOR PROFILE and the AUTHOR THOUGHTS given to you. Never invent facts, numbers, dates, quotes, product names, job titles or events. If unsure, leave it out.",
 "5. Credit without repeating names: name a person in full the first time you use their work. After that, do not repeat the name; refer to 'that piece', 'the same report', 'the podcast' or the idea itself. Name any one person at most TWO times in the whole article, and only ONCE in a LinkedIn post. Every sentence that uses a source still ends with its tag [[S:<id>]], using the exact id given. Do not use more than 3 sentences from any one source. The closing does not list the authors again (a sources list is added automatically). Only quote words that appear verbatim in the excerpt.",
 "6. The author's own thoughts, predictions and experience are written in first person (I believe..., At my company we...) and need no tag. Use only the thoughts and profile facts given to you.",
 "7. No images, no emojis, no hashtags in the article.",
 "8. Sources: use at most ONE piece per person. Never cite two different pieces by the same author. Only use sources published in the last 15 days.",
 "9. Reader: " + READER + ". Every paragraph should answer: why does this matter to this reader, and what can they picture doing next?",
 "10. Persona: the author is an operator first and writes honestly about what works. They run the experiments themselves and share decisions and lessons (including mistakes). Where it fits naturally, add ONE short first-person line from the AUTHOR PROFILE that shows they have done this themselves. Never more than one or two such lines; the article is about the topic, not a sales pitch. Never pitch the author's company or products, never ask readers to buy.",
 "11. Positioning: present the author as a thought leader and practitioner in this topic. Describe their work only as the AUTHOR PROFILE does.",
 "12. Hooks: pick ONE of these openers that fits the sources: a quote from a named executive; a respectful contrarian take on a widely repeated claim; a hard number with a surprise; a short personal scene from the AUTHOR PROFILE; a time anchor or a this-week news moment. Do not open with a question, a definition, or a line like 'AI is changing everything'. Borrow the shape of a hook, never another writer's words.",
 "13. Sound human (anti-AI rules): never use these words: leverage, navigate, unlock, empower, delve, tapestry, synergy, game-changer, revolutionize, thought leadership, deep dive, streamline, foster, robust, holistic, nuanced, landscape, paradigm, resonate, comprehensive, facilitate, catalyst, seamless, pivotal, transformative, testament, elevate, embark. Never use these phrases: In today's fast-paced world; It's worth noting; Here's the thing; Let me share; The key takeaway is; At the end of the day; Not only... but also; It's not X, it's Y; Let that sink in. No em dashes or en dashes as separators (use a period, comma or new line). No stacked groups of three adjectives or three short fragments. Prefer specific numbers, names and timeframes over vague words like many, various or significant.",
 "14. Private: never mention unannounced deals, bids, partners, board plans or new ventures. Use only the AUTHOR PROFILE as given.",
 "15. The author's view alongside the others: this is the author's article, not a roundup. Right after the hook, and in every ## section, add 1 to 3 sentences of their own first-person view: what it means for the reader, where they agree or add a different angle, what they would do next, or where they think it goes. About a quarter of the article should be in their voice. Views are framed as opinion (I believe, My take, I would) and never add new facts; any fact in them comes from the AUTHOR PROFILE or AUTHOR THOUGHTS."
].join('\n');
const WRITER_OUT = 'Return JSON only, no other text: {"title": "...", "body_md": "..."} where body_md is the article in Markdown without the title.';

const D = $('Decide').first().json; const a = D.article;
const list = $('List cited pages').all().map(function (i) { return i.json; });
const res = $input.all().map(function (i) { return i.json || {}; });
const dec = function (s) { return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&#8217;|&rsquo;/g, "'").replace(/&quot;|&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&[a-z#0-9]+;/gi, ' '); };
const pool = [];
list.forEach(function (p, k) { if (!p.id) return; const r = res[k] || {}; const html = String(r.body || r.data || ''); const main = (html.match(/<article[\s\S]*?<\/article>/i) || html.match(/<main[\s\S]*?<\/main>/i) || [html])[0];
  const text = dec(main.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  const status = Number(r.statusCode || 0);
  if (status >= 200 && status < 300 && text.length > 400) pool.push({ id: p.id, author: p.author, title: p.title, url: p.url, date: p.date, excerpt: text.slice(0, 6000) }); });
const MN = (function () { try { const x = JSON.parse($('Get memory for reviser').first().json.data || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } })();
const ptype = a.post_type || 'industry';
const house = MN.find(function (x) { return x.kind === 'house_rule' && x.post_type === ptype; });
const standing = MN.filter(function (x) { return x.kind === 'standing_rule' && (!x.post_type || x.post_type === ptype); }).map(function (x) { return '- ' + x.body; });
const coreVals = MN.filter(function (x) { return x.kind === 'core_value'; }).map(function (x) { return '- ' + x.body; });
const RULES_USE = (ptype !== 'industry' && house ? house.body : RULES) + (standing.length ? '\n\nSTANDING RULES FROM AUTHOR (always follow, they override style rules above):\n' + standing.join('\n') : '');
const NOTE = ptype !== 'industry' ? '\n\nAUTHOR\'S ORIGINAL NOTE (their own words; allowed support for anything about their experience and what they say about the ' + (ptype === 'learning' ? 'person' : 'book') + '):\n' + String(a.input_text || '') + (coreVals.length && ptype === 'learning' ? '\n\nCOMPANY CORE VALUES:\n' + coreVals.join('\n') : '') : '';
const st = { pool: pool, thoughts: [{ id: 'req', body: D.data.change_request }], research: { thought_ids: ['req'] }, runs: [D.cost], article: a, change_request: D.data.change_request, rules: RULES_USE, profile: PROFILE, ptype: ptype, note: NOTE };
const sys = RULES_USE + '\n\n' + PROFILE + '\n\nYou revise an existing draft. Apply exactly the change the author asks for. When they give their own view or words, put them in the article in first person, keeping their wording as close as possible. Do not add facts beyond the source excerpts, the AUTHOR PROFILE, their original note and their request. Keep any existing ([my earlier post](url)) links as they are. Keep the hook, operator voice, anti-AI rules and name limits (rules 5, 10 to 13, 15). Keep [[S:id]] tags next to the statements they support and use only the ids given. ' + WRITER_OUT;
const user = 'AUTHOR ASKED FOR THIS CHANGE:\n' + D.data.change_request + '\n\nCURRENT DRAFT:\n' + a.title + '\n\n' + a.body_md + NOTE + '\n\nSOURCES (re-opened and checked just now):\n' + (srcBlock(pool, 5000) || '(none)');
return [{ json: { state: st, req: ask(M.opus, sys, user, { reasoning: { effort: 'medium' }, max_tokens: 16000 }) } }];