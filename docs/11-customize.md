# 11. Customize it for your field

The engine is generic; the HR Tech flavour sits in a few places.

1. **Voice block** (03 › Settings and 04 › Ask reviser): `AUTHOR`, `AUTHOR_ROLE`, `READER`, `TOPIC`, `PROFILE`. Keep the two copies identical.
2. **Topic words in prompts:** search the Code nodes of 03 for `AI in HR` (Plan web search, Ask researcher) and replace with your field.
3. **Hashtag examples:** 03 › Read tone, ask LinkedIn adapter and 04 › Ask LinkedIn adapter list example hashtags for HR leaders. Swap them for your field.
4. **Image style:** 05 › Plan, the `SAFE` text and the art director's system prompt.
5. **Schedule:** 03's trigger and the `anchor` date. For weekly, remove the off-week check in Settings.
6. **Article length and format:** house rule 3.
7. **Your sources:** rows in `sources`. Five to twelve active voices, at least half with feeds, gives steady material.
8. **Models:** the `M` constant at the top of each Code node.
9. **Sender rules:** 04 › Normalize and check sender (one allowed address, the subject tag).
10. **Standing rules and memory:** the rows in `memory_notes`. Edit them in Supabase or by email (`RULE: ...`, `RULES`, `FORGET n`). The house rules for personal posts are rows 20 and 21.
11. **Final editor:** workflow 11 › Build humanizer request holds the humanizer list and the 10-point compelling check. Change the reader in point 1 and the industry note at the end.
12. **Publishing targets:** 06 is two independent halves (Wix, then LinkedIn). Replace the Wix half with WordPress or Ghost REST calls if you use those; keep the guards.

## Keep these when you change things

- Citation tags and the code check that every tag is in the verified pool.
- A fact-checker from a different model family than the writer.
- Keywords for approve, publish and remove.
- The 4-month thought expiry and the `live_thoughts` view.
- RLS with no policies on every table.
