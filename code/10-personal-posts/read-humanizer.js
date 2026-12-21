// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Read humanizer

// Humanizer result: humanized article goes into state, humanized LinkedIn text into the adapter answer. Original kept if the guard rejected it.
const st = JSON.parse(JSON.stringify($('Read tone, ask LinkedIn adapter').first().json.state));
const r = JSON.parse(JSON.stringify($('LinkedIn adapter (Opus 5.5)').first().json));
const h = $input.first().json || {};
if (h.run) st.runs.push(h.run);
if (h.body_ok) st.draft = { title: String(h.title || st.draft.title), body_md: String(h.body_md) };
let d = null; try { const t = String(r.choices[0].message.content || ''); d = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e) { d = null; }
if (h.li_ok && d) { d.linkedin_text = String(h.linkedin_text); r.choices[0].message.content = JSON.stringify(d); }
st.humanizer_note = String(h.note || 'Humanizer did not run, the draft is unchanged.');
st.tone_note = (st.tone_note ? st.tone_note + ' ' : '') + st.humanizer_note;
return [{ json: Object.assign({}, r, { state: st }) }];
