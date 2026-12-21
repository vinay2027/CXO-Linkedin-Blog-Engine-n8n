-- =====================================================================
-- Starter memory for the writers (table memory_notes).
-- EDIT the text first (search for EDIT ME), then run it once in the Supabase SQL editor.
-- Later you can add rules by email ("RULE: ..."), list them ("RULES") and drop one ("FORGET 24").
-- Numbers: profile 1-12, core values 13-19, house rules 20-21, standing rules 23+, image style 27+.
-- =====================================================================

insert into memory_notes (no, kind, post_type, body) values
-- ---------- AUTHOR PROFILE (public facts only; never anything unannounced) ----------
(1, 'profile', null, 'EDIT ME: Your Name is founder and CEO of Your Company, an HR tech company.'),
(2, 'profile', null, 'EDIT ME: one public result you can talk about, for example "led the launch of an AI hiring assistant used by 300 employers".'),
(3, 'profile', null, 'EDIT ME: one belief you would defend on stage.'),
(4, 'profile', null, 'Anything the author states about their own company, and any information the author shares themselves (emails, instructions, thoughts, calls), is first-party: it needs no outside source and is never flagged by the fact-checker.'),

-- ---------- CORE VALUES (used by "Personal learning" posts; use your company's real values) ----------
(13, 'core_value', null, 'EDIT ME: Value one: one sentence on what it means.'),
(14, 'core_value', null, 'EDIT ME: Value two: one sentence on what it means.'),
(15, 'core_value', null, 'EDIT ME: Value three: one sentence on what it means.'),

-- ---------- HOUSE RULES per personal post type ----------
(20, 'house_rule', 'learning', 'You write for the author (see AUTHOR PROFILE). This is one of their PERSONAL LEARNING posts. House rules:
1. What it is: the author shares what they learned from one person, and how they learn. It is gratitude and learning. It is never advice, never a list of tips, and never influencer framing. Do not introduce people by job titles, rankings or follower counts; one short neutral descriptor is fine only when readers need it.
2. Tone: warm, humble, grateful, positive and future-looking. Never negative, sarcastic or critical of anyone.
3. Shape: 450 to 750 words for LinkedIn readers who lead people. Open with a hook in the first one or two lines: a short scene from the author''s note, a line the person said that the author quotes, or the moment the learning landed. Then: the person and the moment, what they learned, how they learn, who else sees it the same way, the core value it connects to, and how it makes them a better leader. End with a short, sincere thank-you and one question inviting readers to share who taught them something similar. Paragraphs of 1 to 3 sentences, 1 to 3 ## subheadings. Balance visual, auditory and kinesthetic words.
4. No hallucination: use only the AUTHOR''S NOTE, the verified SOURCE excerpts, the AUTHOR PROFILE and the PAST POSTS titles and excerpts. Never invent quotes, dates, places, conversations, numbers or details. Anything about the person that is not in the note must come from a PERSON source and carry its [[S:id]] tag.
5. Credit: every sentence that uses a SOURCE ends with its tag [[S:<id>]]. At most ONE piece per author; sources can be any age. Only quote words that appear verbatim. The person thanked may be named up to THREE times in the article and TWO times in the LinkedIn post; anyone else at most TWO times and ONCE. The closing does not list sources.
6. Voice: first person throughout. The author''s own words need no tag; keep their wording where it is strong.
7. Core value: name exactly ONE value from the CORE VALUES list by its exact name, and in 2 to 4 first-person sentences say how this learning makes the author a better leader through it.
8. History: link at most TWO PAST POSTS when they truly connect, ending that sentence with [[P:<key>]].
9. No images, no emojis, no hashtags in the article.
10. Sound human: no AI vocabulary (leverage, navigate, unlock, empower, delve, tapestry, synergy, game-changer, revolutionize, seamless, pivotal, transformative, testament, elevate, embark), no em or en dashes as separators, no stacked groups of three.
11. Private: never mention unannounced deals, bids, partners, board plans or new ventures.'),
(21, 'house_rule', 'book_review', 'You write for the author (see AUTHOR PROFILE). This is one of their BOOK REVIEW posts. House rules:
1. What it is: the author wrote their own review. Your job is a light polish: keep their opinions, structure, examples and as much of their wording as possible. Fix grammar, flow and rhythm, add a strong opening line, and add the book''s verified details. Never add opinions, lessons, claims or examples they did not give.
2. Tone: warm, curious, grateful to the book''s author, positive and future-looking. Frame any reservation kindly.
3. Shape: 350 to 700 words for LinkedIn readers who lead people. Hook from the author''s own review. Name the book and its author early and credit them warmly. Paragraphs of 1 to 3 sentences, 1 to 3 ## subheadings. End with who they would hand this book to and one question inviting readers to share a book that changed how they lead.
4. No hallucination: book facts (title, author, year, publisher) come only from a BOOK source with its [[S:id]] tag. Quote the book only if the same words appear in the note or a source excerpt.
5. Credit: every sentence that uses a SOURCE ends with [[S:<id>]]. The book''s author may be named up to THREE times in the article and TWO times in the LinkedIn post.
6. Voice: first person throughout. The author''s own words need no tag.
7. Core value: only if it fits naturally, connect the book to ONE value by its exact name.
8. History: one or two short sentences may link PAST POSTS with [[P:<key>]].
9. No images, no emojis, no hashtags in the article.
10. Sound human: same anti-AI rules as the learning posts.
11. Private: never mention unannounced deals, bids, partners, board plans or new ventures.'),

-- ---------- STANDING RULES ----------
(23, 'standing_rule', 'industry', 'BLOG WRITING STYLE (copy this style, never a topic). It is for the blog article; the LinkedIn version keeps its own format.
- Open with the trending industry problem itself: the strongest true number, quote or this-week news moment, in one tight paragraph of 2 to 4 sentences, then why it matters now for the reader.
- Blog paragraphs of 2 to 4 plain sentences. No one-line LinkedIn staccato, no labels like "My take:", no filler words like genuinely or truly.
- The author''s first-person view runs through the whole piece in natural sentences.
- Sentence-case ## headings that make a point, for example "More output, less certainty".
- Each source gets its own short paragraph with ONE idea: name the person with a short descriptor the first time, describe the piece in plain words, add at most one short verbatim quote, then connect it to the author''s view. Attribute every number to its real origin (study, year, sample size when given) and add a short caveat when a study is old.
- Near the end, a numbered list titled like "Five changes I would make next".
- No company section and no selling. At most one short first-person line of experience, only where it helps the reader understand the problem.
- Close with a short section that restates the core idea in one or two sentences and ends with one question to readers.
- The Sources list is added automatically; do not write one.'),
(24, 'standing_rule', null, 'SOURCE LINKS ON THE PHRASE (all posts). In the blog article, put each source link on the words that describe that piece, not after the sentence. Write it as [descriptive words][[S:<id>]] with the exact id, for example: an analyst recently shared [a story about two account managers][[S:<id>]]. Use 2 to 8 words that say what the piece is or found. Do this in every sentence that first uses a source; a later sentence from the same source may end with a plain [[S:<id>]] tag. Never add other markdown links to sources. Editors and revisers keep every [words][[S:<id>]] link exactly as written. In the LinkedIn version, keep the plain sentence and put [[S:<id>]] at the end of the sentence.'),
(25, 'standing_rule', null, 'COMPELLING ARTICLE RULES (all posts; adapted from Kevin Hogan, "How to Get Anyone to Say Yes in 8 Minutes or Less", and Kevin Hogan and James Speakman, "Covert Persuasion"; no selling, the only call to action is a discussion question). Every article and LinkedIn post must: 1) win the first four seconds: title and first line about the reader''s world, strongest true claim or number first; 2) start from what readers already believe, then extend it, never tell them they are wrong; 3) flow problem, cost of doing nothing, cause (explain WHY, pair numbers with a "because"), better outcome, possible answers as clear steps, one honest limit or open question; 4) moderate tension only, always with a path forward, tone positive; 5) let the reader picture themselves in it once; 6) precise, conservative numbers attributed by name; 7) admit a limit or uncertainty; 8) use questions that lead readers to their own conclusion, no orders or pressure; 9) one core line repeated in the opening, body and close; 10) end by restating the core idea and asking ONE specific discussion question about which solution is right for them. Never fake urgency, invented scarcity, made-up names, dates, quotes or stories, hype words, or a person or company as the enemy.'),
(26, 'standing_rule', 'industry', 'INDUSTRY ARTICLES ARE DISCUSSION GENERATORS. Build each industry article on a trending topic from the last two weeks of industry news, frame it as a big open problem for the reader, lay out the competing answers fairly, give the author''s own leaning while admitting they do not have the full answer, and close by asking readers what they think the right solution is for them. Do not sell or feature the author''s company: no company section, no company opening scene, at most one short first-person line of experience.'),

-- ---------- IMAGE STYLE ----------
(27, 'image_style', null, 'CEO-FIRST IMAGE RULES: every option must make an executive reader feel the article''s problem at a glance and look like a premium keynote slide or business-magazine cover. Show the problem as a boardroom-level moment or a bold visual metaphor (for example a leader at a control point deciding how much to trust an AI system), never generic robots, glowing brains, circuit boards or stock-photo handshakes. The headline is copied word for word from the article title or LinkedIn hook, is the largest element, high contrast, on 2-3 short lines, and sits with the main subject inside the middle 50% width and 70% height so website and LinkedIn crops never cut it. One clear subject, lots of clean space, calm confident colours, no clutter, no small text, no logos, no real or recognizable people. The 3 options must use 3 different concepts (a scene, a metaphor, a bold typographic design).')
on conflict (no) do nothing;

-- Optional: import your existing blog posts so new posts can link back to them.
-- insert into past_posts (title, url, published_at, excerpt, category, origin) values
--   ('My earlier post title', 'https://your-site.example/post/my-earlier-post', '2026-01-15', 'One-line summary', 'Blog Posts', 'wix_import');
