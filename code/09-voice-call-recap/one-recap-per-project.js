// Workflow: Blog-Engine · 09 Voice line: call recap email
// Node: One recap per project

const call = $('Check caller and read transcript').first().json;
const acts = $('Build recap request').first().json.acts || [];
let j = null;
try { const t = $input.first().json.choices[0].message.content; j = JSON.parse(String(t).replace(/^[^{]*/, '').replace(/[^}]*$/, '')); } catch (e) { j = null; }
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const list = (title, arr) => (arr && arr.length) ? '<p><b>' + title + '</b></p><ul>' + arr.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '';
// One email per project. Add a project here (and in the gateway) to reuse the line for other work.
const TAGS = { blog: '[Blog-Engine]' };
const NAMES = { blog: 'Blog' };
const out = [];
for (const p of Object.keys(TAGS)) {
  const mine = acts.filter(a => a.project === p);
  let s = j ? j[p] : null;
  if (!s && !mine.length) continue;
  if (!s) s = { summary: 'Recap text could not be written; here is what the tools did.', saved: [], requests: [], follow_ups: ['Approvals, changes and removals are confirmed by email only.'] };
  const log = mine.length ? '<p><b>What the line actually did</b></p><ul>' + mine.map(a => '<li>' + esc(a.action) + ': ' + esc(a.text) + ' <i>(' + esc(String(a.result || '').slice(0, 160)) + ')</i></li>').join('') + '</ul>' : '';
  const html = '<p>Call on ' + esc(call.when) + ', about ' + call.minutes + ' min. Project: <b>' + NAMES[p] + '</b>.</p><p>' + esc(s.summary) + '</p>' + list('Saved', s.saved) + list('Requests', s.requests) + list('Your next steps', s.follow_ups) + log + '<p style="color:#666">Nothing was approved, published or removed by phone. Approvals stay email only.</p>';
  out.push({ json: { subject: TAGS[p] + ' Call recap ' + call.when, html } });
}
return out;
