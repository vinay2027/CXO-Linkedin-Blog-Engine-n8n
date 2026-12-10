# 9. Voice line (optional)

Talk to the desk while you walk or drive: hear what is new, have a draft read to you, save a thought or a link, ask for an urgent article. **Voice only creates requests. Approvals stay email only.**

## Pieces

| Piece | Role |
|---|---|
| Twilio phone number | The number you call (about $1.15/month plus per-minute fees) |
| ElevenLabs Agent | The voice, the conversation and the tool calls |
| 08 Phone gateway (n8n webhook) | One tool endpoint: checks the key and your caller ID, reads or writes Supabase, starts urgent drafts |
| n8n Data Table "Voice-HQ call log" | Every tool action, used by the recap |
| 09 Call recap (n8n webhook) | ElevenLabs post-call webhook: transcript + action log → recap email |

## Setup

1. In n8n create a **Data Table** named `Voice-HQ call log` with text columns `conversation_id`, `project`, `action`, `text`, `result`. Pick it in 08 › Log to call log and 09 › Get actions from call log.
2. Create a **Header Auth** credential: name `x-voice-hq-key`, value a long random secret. Attach it to the webhook nodes of 08 and 09.
3. Put your cell number(s) in `ALLOWED` in 08 › Check caller and plan and in 09 › Check caller and read transcript.
4. Activate 08 and 09 and note their production URLs.
5. In ElevenLabs, create the agent with [`voice/elevenlabs-agent.md`](../voice/elevenlabs-agent.md): prompt, first message, the `voice_hq` webhook tool (with the same secret, stored as an ElevenLabs workspace secret) and the post-call webhook.
6. Buy or import a Twilio number into ElevenLabs and assign it to the agent.
7. Call it from your cell. Then call from another phone: it must say the line is private and hang up.

## Actions the agent can take

`whats_new`, `read_draft` (6-letter code), `save_thought`, `save_reference`, `request_urgent` (starts the cycle), `request_change` and `request_removal` (logged and put in the recap; you confirm by email).

## Security

- The header key is checked by n8n before any code runs; the caller number is checked in code and by the agent prompt.
- The first message is neutral ("Hello?"), and nothing is revealed before the first tool call succeeds.
- To rotate the key: update the n8n credential, the ElevenLabs secret and the post-call webhook header together.

## One line, several projects

The gateway and recap are built for more than one project: add a key to `PROJECTS` in the gateway with its own actions and route, and a matching entry in the recap's `TAGS`. Keep each project's data and recap emails separate.
