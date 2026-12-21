// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Read article humanizer

// Humanized article goes into state before the LinkedIn adapter. Original kept if the guard rejected it.
const st = JSON.parse(JSON.stringify($('Read fact-check').first().json.state));
const h = $input.first().json || {};
if (h.run && Array.isArray(st.runs)) st.runs.push(h.run);
if (h.body_ok) st.draft = { title: String(h.title || st.draft.title), body_md: String(h.body_md) };
st.humanizer_note = String(h.note || 'Humanizer did not run, the draft is unchanged.');
return [{ json: { state: st } }];
