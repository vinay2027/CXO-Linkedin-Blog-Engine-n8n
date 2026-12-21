# Blog Engine for n8n

**An AI thought-leadership desk that researches, writes, fact-checks, illustrates and publishes one article every other week, and does nothing public without your email approval.**

You follow a short list of industry voices. Every other Saturday the engine reads what they published in the last 15 days, opens and checks every link, writes an article plus a LinkedIn post in your voice, fact-checks every sentence against the sources, runs a final editor that removes signs of AI writing and scores the piece out of 10 for how compelling it is, and emails you the draft. You reply `APPROVE`, `CHANGES: ...` or `REJECT`, or just write in plain words: an orchestrator reads every email with a numbered request log and starts the right job. After approval it makes three AI cover images, you pick one, and when you reply `PUBLISH` it posts to your Wix blog and your personal LinkedIn with credits, hashtags and @mentions. A phone line (optional) lets you add thoughts or ask for an urgent article while you walk.

It was built for an HR Tech and AI voice writing for enterprise CHROs, and that is the default setting. Change four lines and it writes for any field.

## What you get

| # | Workflow | What it does |
|---|---|---|
| 01 | Error alerts | Emails you when any Blog-Engine workflow fails |
| 02 | Harvester (daily RSS) | Saves the last 30 days of posts from your voices' RSS feeds |
| 03 | Article cycle | Research, link check, write, fact-check (one fix pass), LinkedIn version, final editor, "called it" tracker, approval email |
| 04 | Email intake and commands | Orchestrator + request log. Reads your replies: thoughts, links, APPROVE, CHANGES, REJECT, REMOVE, URGENT, IMAGE, FINAL, PUBLISH, LEARNING, BOOK, RULE, RULES, FORGET, STATUS, or plain words |
| 05 | Images | 3 low-res options with change ideas, variations, then 2K finals for the website (16:9) and LinkedIn (4:5) |
| 06 | Publish (Wix + LinkedIn) | Posts the approved article with its cover, tags, sources and mentions; emails you both links |
| 07 | Email inbox (IMAP) | Polls a mailbox and hands `[Blog-Engine]` mail to the intake |
| 08 | Voice line: phone gateway | Tool endpoint for an ElevenLabs phone agent (optional) |
| 09 | Voice line: call recap | Emails a recap after every call (optional) |
| 10 | Personal posts | "Personal learning" and "Book review" posts from a one-line idea or your write-up |
| 11 | Final editor | Tone edit + humanizer + 10-point compelling check with a score; guarded so tags, quotes and numbers never change |
| 12 | Request watchdog | Alerts you when a request is stuck; 8 AM digest of open requests |

Plus: the Supabase schema (`supabase/schema.sql`, with `v1.1-additions.sql` for upgrades and `memory-seed.sql` for your starter rules), the ElevenLabs agent setup (`voice/`), paste-ready n8n template texts (`templates/`), every Code node's JavaScript as plain files (`code/`), and the full playbook in `docs/`.

## The rules it lives by

- **No hallucination.** Every fact, number and quote comes from a source excerpt the engine actually opened, and every source sentence carries a citation tag that the fact-checker verifies. If there is not enough verified material, you get a "no draft" note instead of a weak article.
- **Credit everyone.** Each cited person is named and linked on the website and on LinkedIn, and tagged where LinkedIn allows it.
- **Fresh and fair.** Sources from the last 15 days only, at most one piece per person.
- **Your voice, not a roundup.** About a quarter of every article is your first-person view, taken only from your profile and your thoughts.
- **Positive and kind.** Nothing negative, abusive or defamatory about any person, company or product.
- **Discussion, not selling.** Industry articles take a trending problem, lay out the competing answers, give your honest leaning and end by asking readers for their solution. No product pitch.
- **Sounds human.** A last editor removes the usual signs of AI writing and checks the piece against 10 points of compelling writing; you see the score in the approval email.
- **Email is the only approval.** Nothing is published, changed or removed without a keyword reply from your address.

## Quick start

1. Create a Supabase project and run `supabase/schema.sql`, then edit and run `supabase/memory-seed.sql`. Add your voices to `sources`.
2. Import the workflows from `workflows/` into n8n (order in `docs/02-setup.md`).
3. Create the credentials: Supabase, OpenRouter, SMTP, IMAP, and later LinkedIn and Wix MCP.
4. Replace the placeholders (`YOUR_PROJECT_REF`, `you@example.com`, `blog-bot@example.com` and the others listed in `docs/02-setup.md`).
5. Edit the **EDIT ME** block (your name, role, reader, topic and profile) in 03 › Settings and 04 › Ask reviser. [docs/12-about-me-profile.md](docs/12-about-me-profile.md) shows what to put in your profile.
6. Run 03 with `mode: urgent` to get your first draft by email.

Full steps: [docs/02-setup.md](docs/02-setup.md). Everything you need to sign up for: [docs/13-tools-and-accounts.md](docs/13-tools-and-accounts.md).

## Docs

1. [Overview and architecture](docs/01-overview.md)
2. [Setup guide](docs/02-setup.md)
3. [Rules and conditions](docs/03-rules-and-conditions.md)
4. [Writing skill](docs/04-writing-skill.md)
5. [Email commands](docs/05-email-commands.md)
6. [Models and costs](docs/06-models-and-costs.md)
7. [Images](docs/07-images.md)
8. [Publishing, hashtags and tags](docs/08-publishing.md)
9. [Voice line](docs/09-voice-line.md)
10. [Troubleshooting and gotchas](docs/10-troubleshooting.md)
11. [Customize it for your field](docs/11-customize.md)
12. [Your "About me" profile: what to include](docs/12-about-me-profile.md)
13. [Tools and accounts you need](docs/13-tools-and-accounts.md)

## Cost

About $0.45 to $0.65 per article draft in model calls (via OpenRouter), final editor included; reading an email costs about $0.002, about $0.16 per round of three image options and about $0.12 for the two final images. On the every-other-week schedule that is a few dollars a month. The optional phone line adds roughly $12 to $15 a month. Details in [docs/06-models-and-costs.md](docs/06-models-and-costs.md).

## Requirements

n8n (self-hosted or cloud, a recent 1.x or 2.x with Data Tables), a Supabase project, an OpenRouter account, a sending mailbox (SMTP) and a mailbox the engine can read (IMAP). For publishing: a Wix site with the Blog app and a LinkedIn developer app with `w_member_social`. For the phone line: ElevenLabs Agents and a Twilio number. The full list with plans and costs: [docs/13-tools-and-accounts.md](docs/13-tools-and-accounts.md).

## Credits and license

The compelling-writing check is adapted from Kevin Hogan's persuasion books, the humanizer from the open-source humanizer skill (based on Wikipedia's "Signs of AI writing"), and some LinkedIn ideas from the open-source linkedin-skills project. See [CREDITS.md](CREDITS.md). Released under the [MIT License](LICENSE).
