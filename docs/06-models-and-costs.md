# 6. Models and costs

All calls go through OpenRouter with `usage: { include: true }`, so each response carries its real cost, which is saved to `llm_runs`.

| Step | Model (OpenRouter slug) | Why | Notes |
|---|---|---|---|
| Web search per voice | `google/gemini-3.8-flash` + `web` plugin | Cheap, fast, finds pages | Only URLs from the search results are kept |
| Researcher | `google/gemini-4-hydrogen` | Long context, good at choosing | JSON mode |
| Writer, fix pass, reviser | `anthropic/claude-opus-5.5` (medium effort) | Best writing within a $20 per 1M output cap | |
| Fact-checker (first check) | `google/gemini-3.1-pro-preview` | A different family from the writer | Needs `max_tokens` 20000, its thinking counts toward the limit |
| Fact-checker (re-check after the fix pass) | `google/gemini-3.8-flash` | Same family as the first check, much cheaper | |
| Final editor (tone + humanizer + compelling check) | `anthropic/claude-opus-5.5` (medium) | One pass instead of separate tone and humanizer calls | About $0.10 per draft |
| LinkedIn adapter | `anthropic/claude-opus-5.5` (low) | Short form, hooks | |
| Vision tracker, call recap | `google/gemini-3.8-flash` | Simple extraction | |
| Email orchestrator | `anthropic/claude-haiku-5.5` (medium effort) | Reads each email with the request log; about $0.002 per email | Risky actions still need keywords |
| Image art director | `anthropic/claude-opus-5.5` (low) | 3 concepts with change ideas | |
| Images | `google/gemini-nano-banana-3` via `POST /api/v1/images` | Clean headline text in images | Cheaper fallback: `bytedance-seed/seedream-5-5` |

Model ids sit at the top of each Code node in `const M = {...}`. Change them there. Check current names and prices on openrouter.ai before you change anything, as they move often.

## What it costs (measured on real runs, December 2026)

| Item | Cost |
|---|---|
| One article draft (research to approval email, final editor included) | $0.45 to $0.65 |
| One CHANGES revision | about $0.15 to $0.30 |
| One round of 3 image options (1K) + art director | about $0.16 |
| Two final images (2K) | about $0.10 to $0.14 |
| Every other week, with one revision and images | about $2 to $3 a month |
| Phone line: ElevenLabs Starter + Twilio number, ~100 minutes | about $12 to $15 a month |

n8n, Supabase (free tier is enough), Wix and LinkedIn are not counted.

## Spend guardrails

- Use a separate OpenRouter key for this engine and set a monthly limit on it. Start low (about $10 a month) and raise it later.
- If you see a budget error in a reply email, the key limit or a workspace guardrail on OpenRouter has been reached; nothing was started.
- When credit runs low, OpenRouter refuses calls; the error alert email will show it.
- To see spend: `select agent, model, sum(cost_usd) from llm_runs group by 1,2 order by 3 desc;`
