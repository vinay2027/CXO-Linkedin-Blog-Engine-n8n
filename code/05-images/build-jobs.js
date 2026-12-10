// Workflow: Blog-Engine · 05 Images (options, changes, finals)
// Node: Build jobs

const P = $('Plan').first().json;
const r = $input.first().json;
const c = r && r.choices && r.choices[0] && r.choices[0].message;
if (!c) throw new Error('Art director gave no answer: ' + JSON.stringify(r).slice(0, 400));
let t = String(c.content || '').trim();
const s = t.indexOf('{'), e = t.lastIndexOf('}');
if (s < 0 || e < 0) throw new Error('Art director answer had no JSON: ' + t.slice(0, 300));
const d = JSON.parse(t.slice(s, e + 1));
const opts = (d.options || []).slice(0, 3);
if (opts.length < 3) throw new Error('Art director returned ' + opts.length + ' options, expected 3');
return opts.map(function (o, i) {
  const hook = String(o.hook_text || '').trim();
  const prompt = String(o.prompt || '') + (hook ? '\n\nHeadline text, exactly: "' + hook + '"' : '') + '\n\n' + P.safe;
  const body = { model: P.model, prompt: prompt, aspect_ratio: '16:9', resolution: '1K', response_format: 'b64_json' };
  if (P.ref_url) body.input_references = [{ type: 'image_url', image_url: { url: P.ref_url } }];
  const concept = String(o.concept || '') + (hook ? ' Headline: "' + hook + '"' : '');
  return { json: { body: body, meta: { option_no: i + 1, stage: 'draft', variant: 'draft', concept: concept, change_ideas: (o.change_ideas || []).map(String).slice(0, 3), prompt: prompt } } };
});
