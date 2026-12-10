// Workflow: Blog-Engine · 05 Images (options, changes, finals)
// Node: Plan

const M = { art: 'anthropic/claude-opus-5.5', img: 'google/gemini-nano-banana-3' };
const inp = $('Inputs').first().json;
const arts = JSON.parse($('Get article').first().json.data || '[]');
const a = arts[0] || null;
const imgs = JSON.parse($input.first().json.data || '[]');
const SAFE = 'Image rules: CEO-level, visionary, premium editorial image for enterprise CHROs and the C-suite. Bold, confident, optimistic and future-facing, with a cinematic sense of scale and a clear focal point. TEXT: the image carries exactly one short headline, the HOOK given in the prompt in double quotes, copied word for word and spelled exactly, set once in clean modern sans-serif typography, large and legible, in clear negative space and fully inside the frame. SAFE ZONE: Websites and feeds crop this image to other shapes (square, 4:3, wide), so keep the headline and the main subject inside the central area, about the middle 50% of the width and the middle 70% of the height, and set the headline on 2 or 3 short centered lines, never one long line running edge to edge. The outer edges hold only background that can be cropped away without losing anything. No other text, letters, numbers, captions, UI, charts with labels or watermarks. No logos, brand marks or product screens of real companies. No real or recognizable people and no celebrity likeness; any people are anonymous, stylized, seen from behind or as silhouettes. Nothing negative, dystopian, scary or robots replacing humans.';
function fail(msg) { return [{ json: { kind: 'error', message: msg, article: a, code: a ? a.approval_code : '', title: a ? a.title : '' } }]; }
if (!a) return fail('I could not find the article for this image request.');
const mode = String(inp.mode || 'start').toLowerCase();
const pick = parseInt(inp.pick, 10) || 0;
const notes = String(inp.notes || '').trim().slice(0, 2000);
const drafts = imgs.filter(function (i) { return i.stage === 'draft'; });
const lastRound = drafts.reduce(function (m, i) { return Math.max(m, i.round || 0); }, 0);
const latest = drafts.filter(function (i) { return i.round === lastRound; });
if (mode === 'start' && drafts.length) return fail('Image options for this article were already sent (latest is round ' + lastRound + '), so I did not make a new set. Reply to that image email with FINAL 1, 2 or 3 to finish one, or IMAGE: your idea for 3 fresh options.');
const round = (a.image_round || 0) + 1;
const base = { article: a, code: a.approval_code, title: a.title, round: round, model: M.img, safe: SAFE, notes: notes, pick: pick, mode: mode };
let picked = null;
if (pick) { picked = latest.filter(function (i) { return i.option_no === pick; })[0] || null; if (!picked) return fail('I could not find option ' + pick + ' in the latest image round' + (lastRound ? ' (round ' + lastRound + ')' : '') + '. Reply to the latest image email and pick 1, 2 or 3.'); }
if (mode === 'final') {
  if (!picked) return fail('To make the final images, reply with FINAL and the option number, for example: FINAL 2');
  const ref = [{ type: 'image_url', image_url: { url: picked.public_url } }];
  const keep = 'Recreate image 1 as a crisp, detailed, high-resolution final. Keep the same concept, composition, style, colors and mood, and keep its headline text exactly as written in image 1, spelled correctly and fully inside the frame. ' + (notes ? 'Also apply these final touches: ' + notes + '. ' : '');
  const jobs = [
    { variant: 'wix', ar: '16:9', note: 'Frame it as a wide 16:9 website blog cover. Zoom out if needed so the headline and main subject sit fully inside the central safe zone (middle 50% of the width, middle 70% of the height) with generous background on all sides, because the blog page crops the edges; extend the background naturally to fill the frame.' },
    { variant: 'linkedin', ar: '4:5', note: 'Reframe it as a 4:5 portrait image for a LinkedIn feed post, extending the scene naturally top and bottom; keep the main subject and headline fully visible and away from the edges.' }
  ].map(function (j) {
    const prompt = keep + j.note + '\n\n' + SAFE;
    return { body: { model: M.img, prompt: prompt, aspect_ratio: j.ar, resolution: '2K', response_format: 'b64_json', input_references: ref }, meta: { option_no: pick, stage: 'final', variant: j.variant, concept: picked.concept || '', change_ideas: [], prompt: prompt } };
  });
  return [{ json: Object.assign(base, { kind: 'final', jobs: jobs, ref_url: picked.public_url }) }];
}
const body = String(a.body_md || '').replace(/\s*\[\[S:[^\]]+\]\]/g, '').slice(0, 5000);
const li = String(a.linkedin_text || '').replace(/\s*\[\[S:[^\]]+\]\]/g, '').slice(0, 1500);
const sys = 'You are the art director for the author, who writes about AI in HR for enterprise CHROs on LinkedIn and a blog. You design header images that look like a CEO keynote slide or a top business magazine cover: visionary, confident, premium. ' + SAFE + ' Prefer strong visual metaphors over literal office scenes or generic glowing brains and robots. HOOK: for each option pick a headline of 3 to 9 words copied word for word from the article title, the LinkedIn post or the article (its hook lines first). Never invent or reword it. The image concept must express that hook. Each prompt must include the hook in double quotes and say where and how it is set. Return JSON only: {"options": [{"hook_text": "the exact words", "concept": "the idea in one plain sentence", "prompt": "a complete image-generation prompt, 70 to 130 words, covering the headline text and its placement, subject, composition, style, palette and lighting", "change_ideas": ["a short idea to improve or vary it", "another short idea"]}]} with exactly 3 options. Use at least 2 different hooks across the 3 options.';
let user;
if (picked) {
  user = 'ARTICLE TITLE: ' + a.title + '\n\nLINKEDIN POST:\n' + li + '\n\nthe author picked this image (it is attached to the image model as image 1):\nCONCEPT: ' + (picked.concept || '') + '\nPROMPT USED: ' + (picked.prompt || '') + '\n\nCHANGES ASKED: ' + (notes || 'none, give 3 refined variations') + '\n\nWrite 3 variations that apply the changes faithfully. Each prompt must start with "Edit image 1:" and say what to keep and what to change. Keep the headline from image 1 unless the changes ask for different text; any new headline must still be copied word for word from the article. Make the 3 differ slightly in how they apply the change.';
} else {
  user = 'ARTICLE TITLE: ' + a.title + '\n\nLINKEDIN POST (its first lines are the hook):\n' + li + '\n\nARTICLE:\n' + body + (notes ? '\n\nDIRECTION FOR THE IMAGE (follow it): ' + notes : '') + '\n\nGive 3 clearly different concepts: for example one bold visual metaphor, one human-centered scene with anonymous leaders, and one architectural or abstract future-scape. Wide 16:9 compositions.';
}
const req = { model: M.art, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }], max_tokens: 4000, reasoning: { effort: 'low' }, usage: { include: true } };
return [{ json: Object.assign(base, { kind: 'llm', req: req, ref_url: picked ? picked.public_url : '', picked_concept: picked ? picked.concept : '' }) }];
