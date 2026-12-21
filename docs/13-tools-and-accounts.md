# 13. Tools and accounts you need

Everything the engine touches, what it is used for, and whether you need it. Prices are rough and change often; check each vendor before you sign up.

## Required (the core: research, write, approve by email)

| Tool | What it does here | Plan that works | Cost |
|---|---|---|---|
| **n8n** | Runs all 12 workflows | Self-hosted (any VPS) or n8n Cloud, a recent 1.x or 2.x version with Data Tables | Free self-hosted; Cloud from about $20/month |
| **Supabase** | Database (sources, articles, citations, requests, memory, costs) and image storage | Free tier is enough | $0 |
| **OpenRouter** | One API key for every model (Claude, Gemini, the image model), with the cost of each call returned | Pay as you go; put about $10 of credit on it and set a monthly key limit | About $2 to $5/month at one article every other week |
| **Sending mailbox (SMTP)** | Sends drafts, replies and alerts | Any mailbox with SMTP (Google Workspace, Microsoft 365, Zoho, your host's mail) | Usually what you already pay |
| **Reading mailbox (IMAP)** | The engine reads your replies and commands | The same or another mailbox with IMAP, or your own webhook router | Same |

## For publishing (phase 2)

| Tool | What it does here | Notes |
|---|---|---|
| **Wix** site with the Blog app | Website articles with cover image, tags and categories | Connected through the Wix MCP server (n8n credential "Wix MCP OAuth2"). Other blogs work if you swap the Wix half of workflow 06 for WordPress or Ghost REST calls |
| **LinkedIn developer app** | Posts to your personal profile with image, hashtags and @mentions | Needs the "Share on LinkedIn" product (`w_member_social`) and "Sign In with LinkedIn" (`openid`, `profile`). Free |

## Optional

| Tool | What it does here | Cost |
|---|---|---|
| **ElevenLabs Agents** | The phone agent you talk to (workflows 08 and 09) | Starter plan, about $5 to $11/month plus usage |
| **Twilio** | The phone number the agent answers | About $1 to $2/month per number plus minutes |
| **Envato Elements** (or your own photos) | Licensed images if you prefer them to AI images | Subscription |
| **A text editor and GitHub account** | To edit the workflow JSON before import and keep your own copy | Free |

## Models used (all through OpenRouter)

Claude Opus 5.5 (writer, reviser, LinkedIn adapter, final editor, art director), Claude Haiku 5.5 (email orchestrator), Gemini 4 Hydrogen (researcher), Gemini 3.1 Pro (first fact-check), Gemini 3.8 Flash (web search, fact re-check, vision tracker, call recap), Nano Banana 3 (images). See [06-models-and-costs.md](06-models-and-costs.md).

## Not needed

- No paid search API: web search runs through the OpenRouter `web` plugin, and RSS feeds are read by n8n.
- No vector database: memory is plain rows in Supabase.
- No LinkedIn scraping tools: LinkedIn-only posts are forwarded to the engine by email.

## Keep it safe

- Credentials live only in n8n's credential store. None are in the workflow files.
- Use a Supabase project and an OpenRouter key that serve only this engine.
- Keep the "Test call" webhooks disabled except while testing.
