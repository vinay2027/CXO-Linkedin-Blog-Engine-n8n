// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Pick revised email

const j = $('Assemble revised draft').first().json;
const st = $('Ask LinkedIn adapter').first().json.state || {};
function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
let d = {}; try { const r = $('LinkedIn adapter (Opus 5.5)').first().json; const t = String(r.choices[0].message.content || ''); d = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch (e) { d = {}; }
let tags = [...new Set((Array.isArray(d.hashtags) ? d.hashtags : []).map(function (h) { return '#' + String(h || '').replace(/^#+/, '').replace(/[^A-Za-z0-9_]/g, ''); }).filter(function (h) { return h.length > 2 && !/yourcompany/i.test(h); }))].slice(0, 5);
['#HRTech', '#FutureOfWork', '#CHRO'].forEach(function (h) { if (tags.length < 3 && tags.indexOf(h) < 0) tags.push(h); });
const SRC = (function () { try { return JSON.parse($('Get handles').first().json.data || '[]'); } catch (e) { return []; } })();
const pn = function (n) { return String(n || '').replace(/\s*\([^)]*\)\s*$/, '').trim(); };
const handleOf = function (a) { const k = pn(a).toLowerCase(); return SRC.find(function (x) { return pn(x.name).toLowerCase() === k && x.linkedin_handle; }) || null; };
const cited = (st.pool || []).filter(function (p) { return (st.cited || []).indexOf(p.id) >= 0; });
let html = j.html;
const hn = (function () { try { return String($('Read article humanizer').first().json.state.humanizer_note || ''); } catch (e) { return ''; } })();
if (hn) html = html.replace('Fact-check: passed. Source links were re-opened and checked.', 'Fact-check: passed. Source links were re-opened and checked. ' + esc(hn));
const men = [], miss = [], done = {};
const open = '<h3>LinkedIn version</h3><div style="border:1px solid #ddd;border-radius:6px;padding:12px 16px;margin:12px 0;white-space:pre-wrap">';
let a = html.indexOf(open), b = a >= 0 ? html.indexOf('</div>', a + open.length) : -1;
let liBox = a >= 0 && b > a ? html.slice(a + open.length, b) : '';
liBox = liBox.replace(/(\n\s*(#[A-Za-z][A-Za-z0-9_]*\s*)+)+\s*$/, '').trim();
cited.forEach(function (p) {
  const s = handleOf(p.author);
  if (!s) { if (p.kind !== 'reference' && miss.indexOf(pn(p.author)) < 0) miss.push(pn(p.author)); return; }
  if (done[s.linkedin_handle]) return; done[s.linkedin_handle] = 1;
  const name = pn(s.name), url = s.linkedin_url || ('https://www.linkedin.com/in/' + s.linkedin_handle);
  const k = liBox.indexOf(esc(name)); if (k >= 0) liBox = liBox.slice(0, k) + '@' + liBox.slice(k);
  men.push({ name: name, handle: s.linkedin_handle, url: url });
  const li = html.indexOf('<li>' + esc(p.author) + ', '); if (li >= 0) { const e = html.indexOf('</li>', li); if (e > 0) html = html.slice(0, e) + ' · <a href="' + esc(url) + '">' + esc(name) + ' on LinkedIn</a>' + html.slice(e); }
});
liBox = liBox + '\n\n' + esc(tags.join(' '));
a = html.indexOf(open); b = a >= 0 ? html.indexOf('</div>', a + open.length) : -1;
if (a >= 0 && b > a) {
  const extra = '<p style="color:#555">People tagged on LinkedIn: ' + (men.length ? men.map(function (m) { return '<a href="' + esc(m.url) + '">@' + esc(m.name) + '</a>'; }).join(', ') : 'none') + '</p>' +
    (miss.length ? '<p style="color:#b06000">No LinkedIn handle on file for: ' + esc(miss.join(', ')) + '. Send me their handle to have them tagged.</p>' : '');
  html = html.slice(0, a) + '<p style="color:#555">Hashtags (website and LinkedIn): ' + esc(tags.join(' ')) + '</p>' + open + liBox + '</div>' + extra + html.slice(b + 6);
}
return [{ json: { subject: j.subject, html: html, hashtags: tags, mentions: men } }];
