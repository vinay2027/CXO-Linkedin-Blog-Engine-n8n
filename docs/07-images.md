# 7. Images

Images are made **after** the text is approved, so the picture expresses the final words.

## Flow

1. `APPROVE` starts **05 Images** in `start` mode.
2. The art director (Opus, low effort) reads the title, the LinkedIn hook and the article and writes **3 different concepts**, each with a full image prompt and 2 change ideas. Each concept carries **one headline of 3 to 9 words copied word for word** from the title, hook or article.
3. Nano Banana 3 makes 3 low-res 16:9 options. They are stored in the `blog-engine-images` bucket and emailed to you with the concepts and change ideas.
4. You reply:
   - `IMAGE 2: your changes` for 3 variations of option 2 (option 2 is sent to the model as a reference image)
   - `IMAGE: your idea` for 3 fresh options
   - `FINAL 2` (optionally with touch-ups) for the finals
5. Finals: a **16:9 website cover** (zoomed out so nothing important is cropped) and a **4:5 LinkedIn portrait**, both 2K, both keeping the headline exactly.
6. The final-images email tells you to reply `PUBLISH`.

## Image rules (in every prompt)

- CEO-level, visionary, premium editorial look; optimistic and future-facing.
- Exactly one headline, spelled exactly, in clean sans-serif, large and legible.
- **Safe zone:** headline and subject inside the middle 50% of the width and 70% of the height, headline on 2 or 3 short lines. Blog layouts and feeds crop covers to other shapes; the edges must hold only background.
- No other text, no logos or product screens of real companies, no real or recognizable people, nothing dystopian.

## Style memory

The art director also reads the active `image_style` rows of `memory_notes` (add one by email with `RULE image: ...`) and the concepts of your last 3 final covers, so your images keep one brand feel without repeating ideas. The starter rule asks for CEO-first images: the reader feels the problem at a glance, like a keynote slide or a business-magazine cover, with 3 different concepts per round (a scene, a metaphor, a bold typographic design). Learning posts get a warm, human look with anonymous figures; book reviews get one visual metaphor and never the real cover.

## Other sources

The `images` table also accepts `envato` (licensed stock, with item id and licence code required) and `author_upload`. Never pull images from the open web.

## Storage

`blog-engine-images/<CODE>/r<round>-<stage>-<variant>-<option>-<timestamp>.<ext>`, with every image's prompt, concept, model and cost in the `images` table.
