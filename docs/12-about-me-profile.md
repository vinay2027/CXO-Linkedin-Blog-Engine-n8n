# 12. Your "About me" profile: what to include

The models remember nothing between calls. Your profile is how the writer knows who you are. It is pasted into every writing, tone, LinkedIn and fact-check call, and the fact-checker accepts profile facts **without a source**. So only put in facts that are true, public and safe to print.

It lives in the `PROFILE` list inside the **EDIT ME** block of 03 › Settings (copy it to 04 › Ask reviser too).

## The four lines above it

```js
const AUTHOR = 'Alex Example';                       // how you sign your posts
const AUTHOR_ROLE = 'COO of Example Corp, a 300-person logistics software company';
const READER = 'operations leaders at mid-size manufacturers';   // ONE reader
const TOPIC = 'AI in supply chain operations, focused on real products in use today';
```

## What to put in PROFILE (5 to 15 lines, one fact per line)

| Type | Why | Example line |
|---|---|---|
| Role and scale | Credibility in one line | "- Alex runs operations for 300 people across 4 countries." |
| Things you built or led | First-person proof ("operator voice") | "- Led the rollout of an AI scheduling assistant to 40 planners in 2026." |
| Results with numbers | The writer loves a number; only give ones you can say in public | "- Cut quote turnaround from 2 days to 3 hours." |
| How you work | Makes the voice specific | "- Builds automations in n8n personally and prefers cheap models for simple tasks." |
| Beliefs you would defend on stage | Gives the article a stance | "- Believes agents should start with human approval and earn independence." |
| Lessons and mistakes | Honest, human moments | "- Learned the hard way that a pilot without a data owner stalls." |
| Customers or markets you know | Lets the writer connect the topic to the reader | "- Works with buyers on SAP and Oracle." |
| Phrases you use / avoid (optional) | Fine-tunes tone | "- Says 'show me the workflow', never 'synergy'." |

Write each line as a plain fact in the third person. Keep each one short. Start with 5 strong lines and add more as you go.

## Keep OUT of the profile

- Anything unannounced: deals, bids, partners, funding, board plans, new ventures, hires.
- Client names you are not allowed to mention.
- Personal details you would not put on a stage slide (family, health, money).
- Numbers you cannot back up if someone asks.
- Sales pitches. The rules already stop the writer from pitching you; don't feed it one.

## Thoughts vs profile

- **Profile:** lasting facts about you. You edit it by hand.
- **Thoughts:** opinions and ideas of the moment. Email them in (no keyword needed) or say them on the phone line. Each one is used for 4 months, then deleted automatically.

## Keep it fresh

Review the profile every quarter. When a private item becomes public (a launch, a partnership), add it then. When a draft gets a fact about you wrong, fix the profile line it came from, not just the draft.

## Where the profile lives (1.1)

You can keep your profile in two places, and the writers read both:

- the `PROFILE` lines in the EDIT ME block (03 › Settings and 04 › Ask reviser), and
- rows of kind `profile` in the `memory_notes` table (numbers 1 to 12 in `supabase/memory-seed.sql`).

The table is easier to keep current: you can edit it in Supabase without touching the workflows, and the personal posts and the email orchestrator read it too. Keep row 4 (the first-party rule): it tells the fact-checkers that what you say about your own work needs no outside source.

