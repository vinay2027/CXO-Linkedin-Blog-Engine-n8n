// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Pick approval email

const j = $('Assemble draft and email').first().json;
const st = j.state || {};
function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
let v = [];
try { const r = $('LinkedIn adapter (Opus 5.5)').first().json; let t = String(r.choices[0].message.content || ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); v = (JSON.parse(t.slice(s, e + 1)).your_view || []).slice(0, 3); } catch (e) { v = []; }
let html = j.html;
// People tags and hashtags
const SRC = (function () { try { return JSON.parse($('Get sources').first().json.data || '[]'); } catch (e) { return []; } })();
const pn = function (n) { return String(n || '').replace(/\s*\([^)]*\)\s*$/, '').trim(); };
const handleOf = function (a) { const k = pn(a).toLowerCase(); return SRC.find(function (x) { return pn(x.name).toLowerCase() === k && x.linkedin_handle; }) || null; };
const cited = (st.pool || []).filter(function (p) { return (st.cited || []).indexOf(p.id) >= 0; });
const tags = st.hashtags || [];
const men = [], miss = [], done = {};
const open = '<h3>LinkedIn version</h3><div style="border:1px solid #ddd;border-radius:6px;padding:12px 16px;margin:12px 0;white-space:pre-wrap">';
let a = html.indexOf(open), b = a >= 0 ? html.indexOf('</div>', a + open.length) : -1;
let liBox = a >= 0 && b > a ? html.slice(a + open.length, b) : '';
cited.forEach(function (p) {
  const s = handleOf(p.author);
  if (!s) { if (p.kind !== 'reference' && miss.indexOf(pn(p.author)) < 0) miss.push(pn(p.author)); return; }
  if (done[s.linkedin_handle]) return; done[s.linkedin_handle] = 1;
  const name = pn(s.name), url = s.linkedin_url || ('https://www.linkedin.com/in/' + s.linkedin_handle);
  const k = liBox.indexOf(esc(name)); if (k >= 0) liBox = liBox.slice(0, k) + '@' + liBox.slice(k);
  men.push({ name: name, handle: s.linkedin_handle, url: url });
  const li = html.indexOf('<li>' + esc(p.author) + ', '); if (li >= 0) { const e = html.indexOf('</li>', li); if (e > 0) html = html.slice(0, e) + ' · <a href="' + esc(url) + '">' + esc(name) + ' on LinkedIn</a>' + html.slice(e); }
});
if (tags.length) liBox = liBox + '\n\n' + esc(tags.join(' '));
a = html.indexOf(open); b = a >= 0 ? html.indexOf('</div>', a + open.length) : -1;
if (a >= 0 && b > a) {
  const extra = '<p style="color:#555">People tagged on LinkedIn: ' + (men.length ? men.map(function (m) { return '<a href="' + esc(m.url) + '">@' + esc(m.name) + '</a>'; }).join(', ') : 'none') + '</p>' +
    (miss.length ? '<p style="color:#b06000">No LinkedIn handle on file for: ' + esc(miss.join(', ')) + '. Send me their handle to have them tagged.</p>' : '');
  html = html.slice(0, a) + (tags.length ? '<p style="color:#555">Hashtags (website and LinkedIn): ' + esc(tags.join(' ')) + '</p>' : '') + open + liBox + '</div>' + extra + html.slice(b + 6);
}
if (v.length) {
  const block = '<div style="border:2px solid #4a7bd0;border-radius:6px;padding:12px 16px;margin:12px 0;background:#f4f8fe"><h3 style="margin-top:0">Your view: what you could add</h3><p>Ideas to make this article more yours. Reply with <b>CHANGES:</b> and your words, for example "CHANGES: add my view in section 2: ...".</p><ol>' +
    v.map(function (x) { return '<li><b>' + esc(x.where) + ':</b> ' + esc(x.add) + (x.starter ? '<br><i>Starter: "' + esc(x.starter) + '"</i>' : '') + '</li>'; }).join('') + '</ol></div>';
  const k = html.indexOf('<h3>LinkedIn version</h3>');
  html = k >= 0 ? html.slice(0, k) + block + html.slice(k) : html + block;
}
const rid = st.request_id || '';
const rep = (st.research && st.research.report) || [];
const byId = {}; (st.pool || []).forEach(function (p) { byId[p.id] = p; });
let top = '';
if (rid || st.instructions) top += '<div style="border:1px solid #ccc;border-radius:6px;padding:10px 14px;margin:10px 0;background:#fafafa">' + (rid ? '<p style="margin:0 0 6px"><b>Request R-' + esc(rid) + '</b>. Reply STATUS any time to see all open requests.</p>' : '') + (st.instructions ? '<p style="margin:0"><b>Your instructions (followed by the writer and tone editor):</b> ' + esc(st.instructions) + '</p>' : '') + '</div>';
if (rep.length && (st.want_report || rid)) top += '<div style="border:1px solid #ccc;border-radius:6px;padding:10px 14px;margin:10px 0"><h3 style="margin-top:0">Research report: what your voices said (last 15 days, every link opened and checked)</h3><ul>' + rep.map(function (x) { const p = byId[x.source_id]; if (!p) return ''; return '<li><b>' + esc(p.author) + '</b>, <a href="' + esc(p.url) + '">' + esc(String(p.title || '').slice(0, 110)) + '</a>' + (p.date ? ' (' + esc(p.date) + ')' : '') + ': ' + esc(x.said || '') + '</li>'; }).join('') + '</ul></div>';
if (top) { const k = html.indexOf('>'); html = html.slice(0, k + 1) + top + html.slice(k + 1); }
const subject = rid ? String(j.subject).replace('[Blog-Engine]', '[Blog-Engine] R-' + rid) : j.subject;
return [{ json: { subject: subject, html: html } }];

