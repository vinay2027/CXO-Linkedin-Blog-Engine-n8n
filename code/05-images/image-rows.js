// Workflow: Blog-Engine · 05 Images (options, changes, finals)
// Node: Image rows

const P = $('Plan').first().json;
const S = $('Store image').all();
const base = 'https://YOUR_PROJECT_REF.supabase.co/storage/v1/object/public/blog-engine-images/';
const rows = S.map(function (s) {
  const m = s.json.meta;
  return { origin: 'ai_generated', article_id: P.article.id, round: P.round, option_no: m.option_no, stage: m.stage, variant: m.variant, model: P.model, prompt: m.prompt, concept: m.concept, storage_path: 'blog-engine-images/' + s.json.path, public_url: base + s.json.path, cost_usd: s.json.cost, alt_text: (m.concept || P.title || '').slice(0, 300), chosen: m.stage === 'final' };
});
const runs = S.map(function (s) { return { agent: 'image', model: P.model, article_id: P.article.id, tokens_in: 0, tokens_out: 0, cost_usd: s.json.cost }; });
let llmCost = 0;
if (P.kind === 'llm') { const r = $('Art director (Opus 5.5)').first().json; const u = (r && r.usage) || {}; llmCost = Number(u.cost || 0); runs.push({ agent: 'image_director', model: (r && r.model) || 'anthropic/claude-opus-5.5', article_id: P.article.id, tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: llmCost }); }
const total = runs.reduce(function (t, x) { return t + Number(x.cost_usd || 0); }, 0);
return [{ json: { rows: rows, runs: runs, total: total, llm_cost: llmCost } }];
