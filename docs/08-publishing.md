# 8. Publishing, hashtags and tags

`PUBLISH` runs **06 Publish**. It posts to Wix first, then LinkedIn, then emails you both links.

## Categories and history (1.1)

If you fill in your Wix category ids in 06 › Add Wix category, industry articles go to one category and personal posts (learning, book review) to another. After every publish, the post is saved to `past_posts`, so later posts can link back to it and avoid reusing its hook. You can also import your older posts into `past_posts` (see the end of `supabase/memory-seed.sql`).

## Guards

Nothing is posted unless: the article is `approved`, both final images exist, it has no `wix_post_id` yet (no duplicates), every citation tag has a saved source, and the LinkedIn text fits under about 2,950 characters. Otherwise you get a "Not published" email with the reasons.

Run with `dry_run: yes` first: it creates only a Wix **draft** and emails you the exact LinkedIn text.

## Wix (website)

The workflow talks to the **Wix MCP server** (`https://mcp.wix.com/mcp`) with JSON-RPC: `initialize` → take the `mcp-session-id` header → `notifications/initialized` → `tools/call` `ExecuteWixAPI` with a short script that:

1. imports the cover image into the Media Manager and waits for its width and height (a cover without them shows badly),
2. creates blog tags from the hashtags,
3. creates the draft post with `publish: true`, the cover, the excerpt and the rich content,
4. reads back the live URL.

The article Markdown is converted to Wix Ricos (headings, paragraphs, bold, italic, links, bullet lists), citation tags become `([Author](url))` links, and a **Sources** list is appended with each author, title, date and link.

Setup:
- n8n credential **Wix MCP OAuth2**, signed in to the site that hosts your blog (the Blog app must be installed).
- `YOUR_WIX_SITE_ID`: the site id (Wix dashboard URL, or ask the Wix MCP `ListWixSites` tool).
- `YOUR_WIX_MEMBER_ID`: the site member who should appear as the author (Blog › Writers, or the Members API).
- Responses come back as SSE text (`data: {...}`); the Read Wix result node parses that.

## LinkedIn (personal profile)

1. `POST /rest/images?action=initializeUpload` with your member URN as owner.
2. Upload the 4:5 final to the returned URL.
3. `POST /rest/posts` with the commentary, the image and `lifecycleState: PUBLISHED`.

Headers: `LinkedIn-Version: 202606` (use a currently supported version; old ones are retired) and `X-Restli-Protocol-Version: 2.0.0`.

Setup:
- A LinkedIn developer app with **Share on LinkedIn** (`w_member_social`) and **Sign in with LinkedIn** (`openid`, `profile`).
- Your member URN: call `GET https://api.linkedin.com/v2/userinfo` with the credential; `sub` is the id. Replace `YOUR_LINKEDIN_MEMBER_ID`.
- The commentary uses LinkedIn's "little text" format, so `\ | { } @ [ ] ( ) < > # * _ ~` are escaped.

## Hashtags

The LinkedIn adapter returns 3 to 5 hashtags separately from the text: 1 or 2 broad, well-followed tags for your reader (e.g. `#HRTech`, `#FutureOfWork`, `#CHRO`) plus 1 to 3 topic tags. CamelCase, never your company, never a person, never invented. They are stored in `articles.hashtags`, added to LinkedIn as real hashtags (`{hashtag|\#|HRTech}`) and created as Wix blog tags.

## Tagging the people you cite

- Every cited person is named and linked in both versions.
- A **clickable @mention** on LinkedIn needs the person's member URN (`urn:li:person:...`) or a company's `urn:li:organization:N` in `sources.linkedin_urn`. The publisher swaps the first match of their name for `@[Name](urn)`.
- LinkedIn offers no public API to look up another member's URN, so most people start without one. Their names appear as plain text and the approval email lists their LinkedIn handles; add the @tags by editing the post on LinkedIn if you wish.
- Companies you want to tag without researching them: add them to `sources` with `kind = 'firm'` and `active = false`.

## Failure modes

If LinkedIn fails after Wix succeeded, the Wix post stays live and a retry is blocked by `wix_post_id`. Post to LinkedIn by hand, or clear `wix_post_id` only if you delete the Wix post.
