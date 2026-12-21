# 5. Email commands

Write from your own address. Keep `Blog-Engine` in the subject. When you reply to a draft email, the subject keeps its `#CODE`, which tells the engine which article you mean.

**Plain words work too (1.1).** Every email becomes a numbered request (`R-12`) and an orchestrator model reads it with the request log: "write a post about my thought below", "any update?", "redo R-9 but shorter". It starts the right job, or asks you one short question when it truly cannot act. Replies carry the request number in the subject. Put `[TEST]` in a subject to mark a test request.

| First word of your reply | What happens | Conditions |
|---|---|---|
| `APPROVE` | Status becomes `approved`; 3 image options arrive about a minute later | Draft must be `awaiting_approval`. Only the keyword counts, "looks good" does not |
| `CHANGES: soften the second section, add my view on X` | The reviser rewrites, re-opens the cited pages, fact-checks again, saves a new version and emails it | If the revision fails the check, the old version stays and you get the reasons |
| `REJECT` | Status becomes `rejected` | |
| `REMOVE` | Status becomes `removed` | The subject must contain the full article title (the draft email's subject already does). A live post is taken down by hand |
| `URGENT: topic` | Runs the article cycle now on that topic | Usually 10 to 20 minutes |
| `IMAGE 2: warmer colors` | 3 variations of option 2 with your changes | Only on an approved draft, as a reply to an image email |
| `IMAGE: a sunrise over a city of glass` | 3 fresh options in a new direction | Same |
| `FINAL 2` or `FINAL 2: brighter headline` | 2K finals of option 2 for the website (16:9) and LinkedIn (4:5) | Same |
| `PUBLISH` | Posts to Wix and LinkedIn, emails both links | Approved, final images ready, not already on the site |
| `LEARNING: Person name` (new email, subject `[Blog-Engine] LEARNING: Person name`) | A personal learning post: what you learned from that person, researched and tied to one of your core values | A one-line idea in the body is enough (at least 15 characters) |
| `BOOK: Title by Author` (new email) | A book review built on your write-up, lightly polished, book facts verified | Your write-up in the body |
| `RULE: always end with a question to CFOs` | Adds a standing rule every writer follows from now on | `RULE image: ...` adds an image style rule |
| `RULES` | Emails you the numbered list of rules | |
| `FORGET 24` | Turns rule 24 off | |
| `STATUS` or "any update?" | Short report from the request log | |
| anything else | The orchestrator decides: save thoughts and links, start an article, answer, or ask you one question | Thoughts live 4 months |

Notes:
- **Any** free-text reply to an image email is treated as image notes, never as a change to the article.
- Links you forward are opened and checked like any source, and are used first in the next article. They are exempt from the 15-day rule.
- Every command is logged in `commands_log` and `requests`, and every reply email says exactly what happened.
- A one-word "Rejected" reply is not read as REJECT (it usually means "my change was rejected").
- If a request is stuck for 30 minutes you get an alert, and every morning at 8 a digest of what is still open (workflow 12).
