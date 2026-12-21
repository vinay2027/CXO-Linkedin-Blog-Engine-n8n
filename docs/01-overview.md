# 1. Overview and architecture

## The idea

A thought-leadership voice needs three things every week: fresh, credible material; a point of view; and the discipline to publish. This engine handles the first and the third, and keeps asking you for the second.

Each cycle it gathers what a fixed list of voices published in the last 15 days, adds the thoughts you sent in during the week, writes one article for your website and one post for LinkedIn, proves every claim against the sources, and waits for your yes by email.

## The flow

```
               ┌───────────── every day 5 AM ─────────────┐
               │ 02 Harvester: RSS feeds -> source_items   │
               └───────────────────────────────────────────┘
                                   │
Every other Saturday 4 AM          ▼                    URGENT by email or phone
  ────────────────────────► 03 ARTICLE CYCLE ◄──────────────────────────────
                             1 Gather: feeds, 1 web search per voice,
                               your forwarded links, live thoughts, open predictions
                             2 Link check: open every page, needs status 2xx,
                               real text and the author's name
                             3 Researcher: theme, angle, hook, 3-6 picks (1 per person)
                               -> not enough? "no draft" email, stop
                             4 Writer: article with [[S:id]] tags on every source sentence
                             5 Fact-checker (different model family)
                               -> fail? one fix pass + second check -> still fail? blocked report
                             6 LinkedIn adapter: post, 3-5 hashtags, "Your view" ideas
                             7 Final editor (11): tone + humanizer + compelling check,
                               score out of 10 (tags, quotes and numbers must not change)
                             8 Vision tracker: logs your new predictions
                             9 Save everything, email the draft with #CODE and its score
                                   │
                         you reply by email (04 INTAKE: orchestrator + request log R-1, R-2 ...)
        plain words ─► orchestrator decides: new article, personal post, save thought,
                       status, rule, or one short question back to you
        LEARNING / BOOK ─► 10 PERSONAL POSTS: research, write, fact-check, final editor
        APPROVE ─────────────► 05 IMAGES: 3 options -> IMAGE n: changes -> FINAL n -> 2K finals
        CHANGES: ... ─► revise + re-open sources + fact-check -> new version emailed
        REJECT / REMOVE ─► status change only
        PUBLISH ─────────────► 06 PUBLISH: Wix blog post + LinkedIn post, links emailed

Optional: 08/09 VOICE LINE (ElevenLabs + Twilio) -> save thoughts, links, urgent requests; recap by email
Always:   01 ERROR ALERTS -> email when any workflow fails
          12 WATCHDOG -> email if a request is stuck 30+ minutes; 8 AM digest of open requests
```

## Building blocks

| Layer | Tool | Why |
|---|---|---|
| Orchestration | n8n | Every step is a visible node; Code nodes hold the prompts and checks |
| Memory | Supabase (Postgres + Storage) | Sources, verified pieces, thoughts with a 4-month life, articles and versions, citations, predictions, images, a request log, standing rules and profile notes (`memory_notes`), your past posts, an audit log and a cost log |
| Models | OpenRouter | One key for Claude and Gemini models, cost returned on every call |
| Web search | OpenRouter `web` plugin on Gemini Flash | One search per voice that has no feed |
| Email | SMTP out, IMAP in | Approval and commands, with `#CODE` in every subject |
| Website | Wix Blog through the Wix MCP server | Draft and publish posts with a cover image and tags |
| Social | LinkedIn Posts API | Image post on your personal profile, hashtags and @mentions |
| Images | Nano Banana 3 (Gemini image) via OpenRouter | Cover images with one headline from the article |
| Voice (optional) | ElevenLabs Agents + Twilio | Talk to the desk while you walk or drive |

## Why it is built this way

- **Citations are data, not prose.** The writer may only cite ids from the verified pool. Code checks that every tag exists before the fact-checker even runs, and the publisher turns tags into named links. A model cannot invent a source because there is nowhere to put one.
- **Two model families.** Claude writes, Gemini checks. Different families catch different mistakes.
- **Keywords for anything risky.** An orchestrator model (Haiku) reads each email together with the request log and decides what to do, but APPROVE, PUBLISH and REMOVE only work as the first word of your reply. REMOVE also needs the full title in the subject.
- **Memory lives in the database.** Models have no memory between calls, so your profile, standing rules, image style and past posts are stored in Supabase and fed to every writing call. You add or drop rules by email.
- **One last editor.** Every final article and LinkedIn post goes through one pass that does the tone edit, removes signs of AI writing and scores the piece against a 10-point compelling check. Code keeps the original if that pass changes a citation, a quote or a number.
- **Everything is logged.** Every command lands in `commands_log`, every model call in `llm_runs` with its cost, every draft in `article_versions`.
- **One prefix.** Every workflow, subject line and storage path carries `Blog-Engine`, so it never mixes with your other automations.
