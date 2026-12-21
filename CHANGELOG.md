# Changelog

## 1.1.0 (2026-12-21)

### New
- **12 workflows instead of 9.** New: `10 Personal posts` (learning and book review), `11 Final editor` (humanizer + compelling check), `12 Request watchdog`.
- **Email orchestrator and request log.** Every email becomes a numbered request (R-1, R-2 ...). An orchestrator model reads it with the log, so plain-language emails work ("any update?", "redo R-9 but shorter"). It can ask you one short question when it truly cannot act. Keywords still rule for APPROVE, PUBLISH and REMOVE.
- **Final editor on every article and LinkedIn post.** One pass that does the tone edit, removes signs of AI writing (humanizer) and checks 10 points of compelling writing, adapted from Kevin Hogan. The score out of 10 appears in the approval email. A code guard keeps the original text if a citation, quote or number would change.
- **Discussion-style industry articles.** A trending problem, the competing answers laid out fairly, the author's leaning with an honest limit, and a closing question that asks readers for their solution. No company section and no selling.
- **Personal posts.** `LEARNING: Person` and `BOOK: Title by Author` emails. A one-line idea is enough; the engine researches, ties a learning post to one of your core values and links your past posts.
- **Memory in the database.** New `memory_notes` table (profile facts, core values, house rules, standing rules, image style) read by every writer, managed by email with `RULE:`, `RULES`, `FORGET n`. Starter set in `supabase/memory-seed.sql`.
- **First-party rule.** Anything the author says about their own company, anything the author shares, and the author's own earlier articles never need an outside source and are never flagged by the fact-checkers.
- **Links on the phrase.** Source links sit on the words that describe the piece (`[a story about two account managers][[S:id]]`) instead of after the sentence.
- **Images.** CEO-first style rule, style memory from `memory_notes`, the last 3 chosen covers kept in mind, and per-post-type looks for learning posts and book reviews.
- **Publishing.** Wix categories per post type (optional) and every published post saved to `past_posts`.
- **Watchdog.** Alert when a request is stuck for 30 minutes; 8 AM digest of open requests.
- **New doc** `docs/13-tools-and-accounts.md`: every tool and account the engine needs, with plans and rough costs.

### Changed
- Email classifier replaced by the orchestrator on Claude Haiku 5.5 (about $0.002 per email).
- Separate tone editor call removed; its job is part of the final editor (one Opus call instead of two).
- Fact-check re-check after the fix pass now runs on Gemini 3.8 Flash; the first check stays on Gemini 3.1 Pro.
- Revisions no longer make a separate LinkedIn humanizer call; the LinkedIn adapter carries the humanizer rules.
- A lone "Rejected" reply is no longer read as REJECT.
- Budget errors from OpenRouter now produce a plain reply email instead of a silent failure.

### Database
- New tables `requests`, `memory_notes`, `past_posts`; new columns on `articles` (`post_type`, `input_text`, `subject`, `meta`, `wix_category`, `request_id`) and `commands_log` (`request_id`, `reply_text`); functions `blog_engine_ctx`, `blog_engine_new_request`, `blog_engine_stuck_requests`, `blog_engine_refresh_requests`.
- Upgrading from 1.0: run `supabase/v1.1-additions.sql`, then `supabase/memory-seed.sql`, then re-import workflows 03 to 06 and import 10 to 12.

### Safety
- Re-checked: no credentials, keys, passwords, tokens, webhook paths, ids, email addresses, phone numbers or private profile details in any file. Every credential is picked on import.

## 1.0.0 (2026-12-10)
First public release: 9 workflows, Supabase schema, playbook docs, voice agent settings.
