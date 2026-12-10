// Workflow: Blog-Engine · 05 Images (options, changes, finals)
// Node: Store image

const P = $('Plan').first().json;
const jobs = P.kind === 'final' ? $('Final jobs').all() : $('Build jobs').all();
const items = $input.all();
const out = [];
for (let i = 0; i < items.length; i++) {
  const r = items[i].json;
  const d = (r.data || [])[0];
  if (!d || !d.b64_json) throw new Error('The image model returned no image for job ' + (i + 1) + ': ' + JSON.stringify(r).slice(0, 300));
  const mime = d.media_type || 'image/png';
  const ext = mime.indexOf('jpeg') >= 0 ? 'jpg' : (mime.indexOf('webp') >= 0 ? 'webp' : 'png');
  const m = jobs[i].json.meta;
  const file = 'r' + P.round + '-' + m.stage + '-' + m.variant + '-' + m.option_no + '-' + Date.now() + '.' + ext;
  const path = P.code + '/' + file;
  out.push({ json: { path: path, mime: mime, meta: m, cost: Number((r.usage || {}).cost || 0) }, binary: { data: { data: d.b64_json, mimeType: mime, fileName: file, fileExtension: ext } } });
}
return out;
