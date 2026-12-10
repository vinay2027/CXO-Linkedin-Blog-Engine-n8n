# 5. Email commands

Write from your own address. Keep `Blog-Engine` in the subject. When you reply to a draft email, the subject keeps its `#CODE`, which tells the engine which article you mean.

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
| anything else | Thoughts and links are saved for future articles; questions get a short reply | Thoughts live 4 months |

Notes:
- **Any** free-text reply to an image email is treated as image notes, never as a change to the article.
- Links you forward are opened and checked like any source, and are used first in the next article. They are exempt from the 15-day rule.
- Every command is logged in `commands_log`, and every reply email says exactly what happened.
