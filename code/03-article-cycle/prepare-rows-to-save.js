// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Prepare rows to save


const a = JSON.parse($input.first().json.data)[0];
const st = $('Assemble draft and email').first().json.state;
const claims = (st.fc && st.fc.claims) || [];
const refIds = st.pool.filter(function (p) { return p.kind === 'reference' && st.cited.indexOf(p.id) >= 0 && p.ref_id; }).map(function (p) { return p.ref_id; });
return [{ json: {
  article_id: a.id,
  version: [{ article_id: a.id, version: 1, title: st.draft.title, body_md: st.draft.body_md, linkedin_text: st.linkedin, hashtags: st.hashtags || [], reason: 'First draft (' + st.settings.mode + ')' }],
  citations: st.cited.map(function (id) { const c = claims.find(function (x) { return x.source_id === id; }) || {}; return { article_id: a.id, source_item_id: id, claim: c.claim || '', verified: true, verified_at: new Date().toISOString() }; }),
  predictions: st.new_predictions.map(function (p) { return { article_id: a.id, claim: p.claim, made_on: st.settings.today }; }),
  runs: st.runs.map(function (r) { return Object.assign({ article_id: a.id }, r); }),
  ref_filter: refIds.length ? 'id=in.(' + refIds.join(',') + ')' : 'id=is.null'
} }];
