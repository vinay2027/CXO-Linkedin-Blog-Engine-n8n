// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Settings

const inp = (function () { try { return $('Urgent article (called by intake)').first().json || {}; } catch (e) { return {}; } })();
const mode = inp.mode === 'urgent' ? 'urgent' : 'weekly';
if (mode !== 'urgent') {
  const anchor = Date.parse('2026-12-19T09:00:00Z');
  const weeks = Math.round((Date.now() - anchor) / (7 * 864e5));
  if (weeks < 0 || weeks % 2 !== 0) return [];
}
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
const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)];
function rowsOf(n) { try { const x = JSON.parse($(n).first().json.data || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } }
const MN = rowsOf('Get memory notes');
const memProfile = MN.filter(function (x) { return x.kind === 'profile'; }).map(function (x) { return '- ' + x.body; });
const standing = MN.filter(function (x) { return x.kind === 'standing_rule' && (!x.post_type || x.post_type === 'industry'); }).map(function (x) { return '- ' + x.body; });
const hooks = rowsOf('Get recent hooks').map(function (a) { const f = String(a.linkedin_text || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean)[0] || ''; return f.replace(/\s*\[\[S:[^\]]+\]\]/g, '').slice(0, 200); }).filter(Boolean);
const PROFILE_USE = memProfile.length ? 'AUTHOR PROFILE (their own experience; public facts you may use as given, without a source tag; never stretch or add to them):\n' + memProfile.join('\n') : PROFILE;
const RULES_USE = RULES + (standing.length ? '\n\nSTANDING RULES FROM AUTHOR (always follow; they override the style rules above):\n' + standing.join('\n') : '') + (hooks.length ? '\n\nHIS RECENT OPENING LINES (do not reuse these hooks or their shape; keep their voice consistent):\n' + hooks.map(function (h) { return '- ' + h; }).join('\n') : '');
const INSTR = String(inp.instructions || '').trim().slice(0, 4000);
const OWN = String(inp.own_thought || '').trim().slice(0, 6000);
const RULES_FINAL = RULES_USE + (INSTR ? '\n\nAUTHOR\'S INSTRUCTIONS FOR THIS ARTICLE (their own words; follow them exactly; they override the style rules above, but never the no-hallucination, tone and privacy rules):\n' + INSTR : '') + (OWN ? '\n\nTHIS ARTICLE IS BUILT ON AUTHOR\'S OWN THOUGHT (it is given to you as a AUTHOR THOUGHT starting with "MY OWN THOUGHT"). Their thought and experience are the spine and their first-person voice leads. Other voices are optional support: cite one only where it truly connects, and never force a citation. If no other voice connects, the article stands on their thought alone.' : '');
return [{ json: { request_id: String(inp.request_id || ''), instructions: INSTR, own_thought: OWN, want_report: String(inp.want_report || '') === 'true', mode: mode, topic: String(inp.topic || ''), code: c, since: new Date(Date.now() - 15 * 864e5).toISOString(), today: new Date().toISOString().slice(0, 10), rules: RULES_FINAL, profile: PROFILE_USE } }];
