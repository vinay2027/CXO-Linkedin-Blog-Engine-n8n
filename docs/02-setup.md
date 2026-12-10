# 2. Setup guide

Plan about two hours for the core (steps 1 to 7) and another hour each for publishing and the phone line.

## 1. Supabase

1. Create a new project (keep it separate from other work).
2. SQL editor: run `supabase/schema.sql`. It creates 11 tables, the `live_thoughts` view, a nightly job that deletes expired thoughts, and the public `blog-engine-images` storage bucket.
3. Add your voices to `sources` (5 to 12 people works well). Give each a `name` exactly as it should be credited, an `rss_url` if they have a feed, and a `linkedin_handle`. Leave `rss_url` empty for people who mostly post on LinkedIn or podcasts; the cycle web-searches them.
4. Note your **project ref** (the part before `.supabase.co`) and the **service role key** (Project Settings › API). The service key never leaves n8n.

## 2. Accounts and keys

| Credential in n8n | Type | Used by |
|---|---|---|
| Supabase | Supabase API (host `https://YOUR_PROJECT_REF.supabase.co`, service role key) | all |
| OpenRouter | OpenRouter API | 03, 04, 05, 09 |
| SMTP | SMTP (the mailbox that sends, e.g. `blog-bot@yourdomain`) | 01, 03, 04, 05, 06, 09 |
| IMAP | IMAP (the mailbox the engine reads) | 07 |
| LinkedIn | LinkedIn OAuth2 (your developer app, scope `w_member_social`, `openid`, `profile`) | 06 |
| Wix MCP | Wix MCP OAuth2 (sign in to the site that hosts your blog) | 06 |
| Voice-HQ key | Header Auth, name `x-voice-hq-key`, value = a long random secret | 08, 09 |

Put about $10 of credit on OpenRouter. Low credit makes calls fail with an error that looks unrelated.

## 3. Import the workflows

In n8n: **Workflows › Import from file**, in this order: `01` … `09`. After each import, open every node that shows a red warning and pick the matching credential from the table above.

Then wire the workflows to each other (Execute Workflow nodes, pick from the list):

| In workflow | Node | Points to |
|---|---|---|
| 04 Email intake | Start urgent article | 03 Article cycle |
| 04 Email intake | Make images, Start images | 05 Images |
| 04 Email intake | Publish article | 06 Publish |
| 07 Email inbox | Send to intake | 04 Email intake |
| 08 Phone gateway | Blog: start urgent draft | 03 Article cycle |

In **Settings** of workflows 02 to 09, set **Error workflow** to `01 Error alerts`, and set the **timezone** to yours (the schedule runs Saturday 4 AM in that timezone).

## 4. Replace the placeholders

Search each workflow (Ctrl+F in the editor, or a text editor before import) and replace:

| Placeholder | Replace with | Where |
|---|---|---|
| `YOUR_PROJECT_REF` | your Supabase project ref | every Supabase URL, image URLs |
| `you@example.com` | the address you write from (the ONLY sender the intake obeys) | every Send Email node, 04 › Normalize and check sender |
| `blog-bot@example.com` | the sending mailbox | every Send Email node, 04 › Normalize and check sender |
| `YOUR_WIX_SITE_ID`, `YOUR_WIX_MEMBER_ID` | see [08-publishing.md](08-publishing.md) | 06 › Build Wix post |
| `urn:li:person:YOUR_LINKEDIN_MEMBER_ID` | see [08-publishing.md](08-publishing.md) | 06 › LinkedIn start upload, LinkedIn prep |
| `5551234567` | your cell number(s), last 10 digits | 08 › Check caller and plan, 09 › Check caller and read transcript |
| `yourcompany` | your company name (it is filtered out of hashtags) | 03 › Read LinkedIn, ask vision tracker; 04 › Pick revised email |

## 5. Your voice (the most important step)

Open **03 › Settings** and edit the block marked `EDIT ME`:

```js
const AUTHOR = 'Your Name';
const AUTHOR_ROLE = 'founder and CEO of Your Company, an HR tech company';
const READER = 'enterprise CHROs and HR leaders at large companies';
const TOPIC = 'AI in HR and HR technology, focused on enterprise vendors and real products that exist today';
```

Then replace the example lines of `PROFILE` with 5 to 15 short, **public** facts about you: what you built, what you led, numbers you can share, positions you would defend. The writer uses these as your first-person proof and the fact-checker accepts them without a source. Keep anything unannounced out of it.

Copy the same block into **04 › Ask reviser**, so revisions follow the same rules.

Also in Settings: the `anchor` date decides which Saturdays run. Set it to the first Saturday you want a draft.

## 6. Email in

Pick one:

- **IMAP (simplest):** activate `07 Email inbox (IMAP)`. It polls for unread mail with `Blog-Engine` in the subject.
- **Your own router:** if you already receive mail by webhook, call `04` with `{ from, subject, body }`.

The intake ignores any mail that is not from `you@example.com` or has no `Blog-Engine` in the subject.

## 7. First run

1. Activate 01, 02, 04 and 07 (and 03 for the schedule).
2. Run 02 once by hand to fill `source_items`.
3. Send yourself an urgent request: email the engine with subject `[Blog-Engine] urgent` and body `URGENT: what agentic AI means for HR operations`. Or open 03 and execute it with `{ "mode": "urgent", "topic": "..." }`.
4. In 10 to 20 minutes you get the draft email. Reply `CHANGES: ...` once to try a revision, then `APPROVE`.

## 8. Images and publishing

Activate 05 (images start automatically after APPROVE) and set up 06 with [08-publishing.md](08-publishing.md). Run 06 once with `dry_run: yes`: it creates only a Wix draft and emails you the LinkedIn text.

## 9. Phone line (optional)

Follow [09-voice-line.md](09-voice-line.md).

## Test webhooks

05 and 06 include a **Test call (keep disabled)** webhook. Enable it only while testing, then disable it again: anyone who knows the URL could otherwise trigger the step.
