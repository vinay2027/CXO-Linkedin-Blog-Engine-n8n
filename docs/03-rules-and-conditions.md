# 3. Rules and conditions

Rules live in two places: the **house rules** the models are told (03 › Settings `RULES`, copied in 04 › Ask reviser), and **hard checks in code** that do not depend on a model behaving. Where a rule matters for trust, both exist.

## House rules (sent to every writing and checking model)

1. **Topic:** your `TOPIC` (default: AI in HR and HR technology, enterprise vendors, real products).
2. **Tone:** positive, optimistic, future-looking. Never negative, sarcastic, abusive or defamatory about anyone. Disagreement is framed constructively.
3. **Style:** written to be read on LinkedIn. Warm, engaging, professional. 600 to 900 words, a strong hook in the first lines, data from the sources, balanced visual / auditory / kinesthetic words, paragraphs of 1 to 3 sentences, 2 to 4 `##` subheadings, a forward-looking close and one question.
4. **No hallucination:** facts only from source excerpts, the author profile and the author's thoughts.
5. **Credit without repeating names:** full name on first use; at most twice per article and once per LinkedIn post; every source sentence ends with `[[S:<id>]]`; at most 3 sentences per source; quotes only if verbatim.
6. **The author's thoughts** are first person and need no tag.
7. **No images, emojis or hashtags** in the article body.
8. **One piece per person, last 15 days only.**
9. **Reader:** your `READER`; every paragraph answers "why does this matter to them, and what can they picture doing next?"
10. **Operator persona:** one or two first-person proof lines from the profile, never a sales pitch.
11. **Positioning:** describe the author only as the profile does.
12. **Hooks:** named-exec quote, respectful contrarian take, number with a surprise, personal scene, or a this-week moment. Never a question, a definition or "AI is changing everything".
13. **Sound human:** banned words, banned phrases, no dashes as separators (see [04-writing-skill.md](04-writing-skill.md)).
14. **Private:** no unannounced deals, partners, plans or ventures.
15. **The author's view:** after the hook and in every section; about a quarter of the piece; opinion only, no new facts.

## Standing rules from memory

Besides the 15 house rules in code, every writer reads the active rows of `memory_notes` (see `supabase/memory-seed.sql`). The starter set adds: a blog style guide (open with the trending problem, short plain paragraphs, a numbered "changes I would make" list, closing question), links placed on the descriptive phrase (`[a story about two account managers][[S:id]]`), the 10-point compelling rules, and "industry articles are discussion generators": a trending problem, the competing answers laid out fairly, the author's leaning with an honest limit, and one question asking readers for their solution. No company section and no selling.

## Hard checks in code

| Where | Check | If it fails |
|---|---|---|
| 03 Get posts / Ask researcher | Published in the last 15 days (links you forward are exempt) | Not offered to the researcher |
| 03 Check links and authors | Page returns 2xx, has more than ~400 characters of real text, and shows the author's name | Not used; status saved on `source_items` |
| 03 Plan web search | One search per voice without a feed; only URLs found in search results | Nothing is guessed |
| 03 Read research | At most one pick per person (hard dedupe); at least 2 picks from 2 different people | "No draft this time" email explaining what was missing |
| 03 Check citations | Every `[[S:id]]` exists in the verified pool, and only those ids | Treated as a fact-check failure |
| 03 Fact-checker | Each tagged sentence is supported by its excerpt, named people match the source author, quotes are verbatim, untagged facts are opinion or profile facts, nothing private, nothing negative | One fix pass by the writer, then a second check |
| 03 Second fact-check | Same | Blocked report emailed; article saved as `failed_verification`, never sent for approval |
| 11 Final editor | Same set of `[[S:]]`/`[[P:]]` tags, every quote unchanged (cutting is fine), no new number, length within 70% to 130% | That part keeps the fact-checked text; the draft is never blocked |
| 03, 04, 10 Fact-checkers | Anything the author states about their own company, any information the author shares (emails, instructions, thoughts, calls) and the author's own earlier articles are first-party | Never listed as a problem; no outside source needed |
| 03 Vision tracker | Only the author's own forward-looking statements | Saved to `predictions` for future "called it" moments |
| 04 Normalize and check sender | Sender is one of your addresses and the subject contains `Blog-Engine`; a lone "Rejected" is not read as REJECT | Email ignored silently |
| 04 Orchestrator | Every email becomes a numbered request (R-n) with its state; follow-ups link to the earlier request | If the model budget is used up, AI commands are refused with a plain reply |
| 04 Decide | APPROVE, PUBLISH only as the first word | Treated as a question, with a safe reply |
| 04 Decide | REMOVE needs the full article title in the subject | Nothing removed, reply explains |
| 04 Decide | APPROVE only when status is `awaiting_approval` | Reply says why nothing happened |
| 04 Decide | Any reply to an image email changes images only, never the article | Routed to 05 |
| 04 CHANGES path | Sources are re-opened, revision is fact-checked again | Revision blocked, original stays |
| 05 Plan | Images only for approved or published drafts; `start` refuses a second set | Problem email |
| 06 Prepare | Status approved, both final images exist, no Wix post yet, LinkedIn text under ~2,950 characters, every tag has a saved source | Not-published email listing the reasons |
| Supabase | Thoughts expire after 4 months; agents read the `live_thoughts` view; a nightly job deletes expired rows | An expired thought cannot be used |
| Supabase | RLS on every table, no policies | Only the service-role key in n8n can read or write |
| 08 / 09 | Header key on the webhook, caller number on an allow list | "Sorry, this line is private" |
| 12 Watchdog | A request still `received` or `working` after 30 minutes | One alert email per request |

## Schedule

- **Harvester:** daily, 5 AM.
- **Article cycle:** the trigger fires every Saturday at 4 AM; Settings skips the off weeks by counting from the `anchor` date. URGENT runs at any time.
- **Thought cleanup:** nightly in Supabase (`pg_cron`).
- **Watchdog:** every 15 minutes; daily digest at 8 AM when something is open.

## Status life cycle of an article

`researching → awaiting_approval → (changes_requested → awaiting_approval)* → approved → published`
Side exits: `rejected`, `removed`, `failed_verification`.
