# n8n Creator Hub submissions (paste-ready)

Submit each workflow as its own template at the n8n Creator Hub. For every one: upload the JSON from `workflows/`, paste the title and description below, and link the GitHub repo for the full setup. Credentials are already stripped.

Repo link to use everywhere: `https://github.com/<account>/CXO-Linkedin-Blog-Engine-n8n`

---

## 1. AI article cycle: research, write and fact-check a LinkedIn-ready article with email approval
**File:** `03-article-cycle.json`  **Categories:** AI, Marketing, Content Creation

Every other Saturday (or on demand), this workflow reads what the industry voices you follow published in the last 15 days, opens and verifies every link, and writes a 600 to 900 word article plus a LinkedIn post in your voice. Every source sentence carries a citation tag, and a second model family fact-checks each claim against the source excerpts, with one automatic fix pass. The draft reaches you by email with sources, hashtags and "your view" suggestions. Nothing is published without your reply.

**How it works:** RSS + per-voice web search (OpenRouter web plugin) → link and author check → Gemini researcher → Claude writer → Gemini fact-checker → Claude LinkedIn adapter → final editor (tone, humanizer, compelling score out of 10) → predictions tracker → Supabase → approval email.

**Setup:** Supabase project with the schema from the repo, OpenRouter and SMTP credentials, replace `YOUR_PROJECT_REF` and the two example email addresses, then edit the EDIT ME block in the Settings node (name, role, reader, topic, profile). About $0.50 per draft. Also import 11 Final editor.

**Works with:** 02 Harvester, 04 Email intake (for APPROVE / CHANGES / URGENT), 01 Error alerts.

---

## 2. Email command desk for an AI blog: approve, revise, reject and publish by reply
**File:** `04-email-intake-and-commands.json`  **Categories:** AI, Productivity

Reply to a draft email with APPROVE, CHANGES: ..., REJECT, REMOVE, URGENT: topic, IMAGE, FINAL or PUBLISH, start personal posts with LEARNING: or BOOK:, manage standing rules with RULE:, RULES and FORGET, or just write in plain words. An orchestrator model reads every email with a numbered request log (R-1, R-2 ...), starts the right job and can ask you one short question, but every risky action needs its keyword as the first word, only your address is obeyed, and REMOVE needs the full title in the subject. CHANGES re-opens the sources and runs the fact-check again before sending the new version.

**Setup:** same Supabase, OpenRouter and SMTP credentials; set your sender address in "Normalize and check sender"; point the Execute Workflow nodes at the cycle, images and publish workflows. Feed it email with 07 (IMAP) or your own router.

---

## 3. AI cover images with a headline, picked and refined by email
**File:** `05-images.json`  **Categories:** AI, Design, Marketing

After an article is approved, an art-director model writes 3 concepts, each carrying one headline copied word for word from the article. Nano Banana 3 (via OpenRouter's Images API) renders 3 options that are emailed with change ideas. Reply IMAGE 2: your changes for variations, or FINAL 2 for a 16:9 website cover and a 4:5 LinkedIn image at 2K, with a crop-safe layout. About $0.16 per round.

**Setup:** Supabase (public `blog-engine-images` bucket), OpenRouter, SMTP.

---

## 4. Publish an approved article to a Wix blog and LinkedIn with credits, hashtags and mentions
**File:** `06-publish-wix-linkedin.json`  **Categories:** Marketing, Social Media

Posts the approved article to your Wix blog through the Wix MCP server (cover image, tags, Ricos rich content, a sources list with links) and then to your personal LinkedIn with the 4:5 image, real hashtags and @mentions for people whose member URN you store. Guards stop duplicates, missing images and over-long posts. A dry-run mode creates only a Wix draft.

**Setup:** Wix MCP OAuth2 and LinkedIn OAuth2 (`w_member_social`) credentials, your Wix site and member ids, your LinkedIn member URN.

---

## 5. Daily RSS harvester into Supabase
**File:** `02-harvester-daily-rss.json`  **Categories:** Data, Content

Reads every active feed in a Supabase `sources` table each morning, keeps the last 30 days, maps the author to the person you follow and saves new posts without duplicates.

---

## 6. Private AI phone line for your blog with ElevenLabs Agents
**Files:** `08-voice-phone-gateway.json` and `09-voice-call-recap.json`  **Categories:** AI, Voice

Call a Twilio number answered by an ElevenLabs agent to hear what's new, have a draft read to you, save a thought or link, or start an urgent article. The webhook checks a header key and your caller ID; voice can only create requests, approvals stay by email. After each call you get a recap email built from the transcript and the action log.

**Setup:** ElevenLabs agent (settings in the repo's `voice/` folder), a Header Auth credential, an n8n Data Table "Voice-HQ call log", your cell number in the allow list.

---

## 7. Error alerts by email
**File:** `01-error-alerts.json`  **Categories:** Utility

Set as the error workflow on the others; emails the failed workflow, step and message.

---

## 8. Personal learning and book review posts from a one-line idea
**File:** `10-personal-posts.json`  **Categories:** AI, Content Creation

Send "LEARNING: a person's name" with one line about what you learned from them, or "BOOK: Title by Author" with your own review. The workflow researches the person or book (verified links only), loads your profile, standing rules, core values and past posts from Supabase, writes a warm first-person LinkedIn and blog post, fact-checks it, runs the final editor and emails it for approval. It never invents personal events.

**Setup:** the repo's Supabase schema and `memory-seed.sql`, OpenRouter and SMTP credentials. Called by the email intake; also import 11 Final editor.

---

## 9. Final editor: humanizer + compelling-writing score for AI drafts
**File:** `11-final-editor-humanizer.json`  **Categories:** AI, Content Creation

A sub-workflow you can call from any writing flow with `title`, `body_md`, `linkedin_text`, `post_type` and `rules`. One Claude pass removes signs of AI writing (based on Wikipedia's "Signs of AI writing"), does the tone edit and checks 10 points of compelling, non-salesy writing, returning a score out of 10 and what it fixed. A code guard keeps the original text if a citation tag, a quote or a number would change, so it never breaks a fact-checked draft.

**Setup:** one OpenRouter credential. Edit the reader in point 1 of the compelling check.

---

## 10. Request watchdog and daily digest by email
**File:** `12-request-watchdog.json`  **Categories:** Productivity, DevOps

Every 15 minutes it asks Supabase for requests that have been stuck for more than 30 minutes and emails you once per request; every morning at 8 it sends a digest of what is still open. Uses the `requests` table and functions from the repo's schema.

**Setup:** Supabase and SMTP credentials, replace `YOUR_PROJECT_REF` and the two example email addresses.
