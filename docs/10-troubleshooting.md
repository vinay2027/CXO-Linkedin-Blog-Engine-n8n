# 10. Troubleshooting and gotchas

| Symptom | Cause | Fix |
|---|---|---|
| Every model call fails at once | OpenRouter credit is low or a key limit was hit | Top up; check the key's limit |
| Fact-checker returns empty or cut JSON | Gemini "thinking" tokens count toward `max_tokens` | Keep 20000 on the fact-check nodes |
| "No draft this time" email | Fewer than 2 verified pieces from 2 people in 15 days | Add voices with RSS feeds, forward links during the week, or widen the topic |
| Voices on LinkedIn only are never found | LinkedIn pages cannot be fetched or verified | Prefer voices with a blog, newsletter or podcast; forward their LinkedIn posts' text or links by email |
| A page is credited to the wrong person | Some pages mention another author in the body | The check looks for the name on the page; for stricter matching, check the byline or `meta[name=author]` |
| Nothing happens when you reply | Wrong sender address, `Blog-Engine` missing from the subject, or 07 inactive | Check 04's sender constant and the subject |
| "approve" did not approve | Only `APPROVE` as the first word counts | Reply again starting with APPROVE |
| REMOVE did nothing | The subject must contain the full title | Reply to the draft email itself |
| A reply to an image email did not change the text | By design: image emails only change images | Reply to the draft email with CHANGES |
| Wix cover cropped | The blog layout crops covers | The safe-zone rule handles new images; for an old post, regenerate with FINAL and update it |
| Wix answer cannot be read | The MCP server answers as SSE text | Keep the response format "text" on the Wix nodes |
| LinkedIn 426 or version error | That `LinkedIn-Version` is retired | Use a current YYYYMM version |
| @mentions are plain text | No `linkedin_urn` for that person | See [08-publishing.md](08-publishing.md) |
| Code node error "URL is not defined" | Some n8n sandboxes have no `URL` class | Use a regex to read hosts, as the other nodes do |
| Supabase TLS reset now and then | Network blips | The read nodes retry 3 times |
| Webhook works in test but not live | Test URL vs production URL | Use `/webhook/...` for production and activate the workflow |
| Reply says the model budget is used up | The OpenRouter key limit or a workspace guardrail was reached | Raise the limit on openrouter.ai and send the email again |
| A request stays "working" | A sub-workflow failed or timed out | The watchdog emails you after 30 minutes; check the execution named in the error alert, then reply "retry R-n" |
| The fact-checker flags your own statement | It did not see the first-party rule | Keep profile row 4 in `memory_notes` (first-party rule) active |
| Approval email shows no compelling score | The final editor call failed | The draft is unchanged and still valid; check workflow 11's execution |

Before asking for help, open the failed execution in n8n: the error alert email names the step.
