// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Pick approval email

const j = $('Assemble draft and email').first().json;
const st = j.state || {};
function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
let html = j.html;
const SRC = (function () { try { return JSON.parse($('Get sources').first().json.data || '[]'); } catch (e) { return []; } })();
const pn = function (n) { return String(n || '').replace(/\s*\([^)]*\)\s*$/, '').trim(); };
const handleOf = function (a) { const k = pn(a).toLowerCase(); return SRC.find(function (x) { return pn(x.name).toLowerCase() === k && x.linkedin_handle; }) || null; };
const cited = (st.pool || []).filter(function (p) { return (st.cited || []).indexOf(p.id) >= 0 && p.kind !== 'reference'; });
const tags = st.hashtags || [];
const men = [], miss = [], done = {};
const open = '<h3>LinkedIn version</h3><div style="border:1px solid #ddd;border-radius:6px;padding:12px 16px;margin:12px 0;white-space:pre-wrap">';
let a = html.indexOf(open), b = a >= 0 ? html.indexOf('</div>', a + open.length) : -1;
let liBox = a >= 0 && b > a ? html.slice(a + open.length, b) : '';
cited.forEach(function (p) {
  const s = handleOf(p.author);
  if (!s) { if (miss.indexOf(pn(p.author)) < 0) miss.push(pn(p.author)); return; }
  if (done[s.linkedin_handle]) return; done[s.linkedin_handle] = 1;
  const name = pn(s.name), url = s.linkedin_url || ('https://www.linkedin.com/in/' + s.linkedin_handle);
  const k = liBox.indexOf(esc(name)); if (k >= 0) liBox = liBox.slice(0, k) + '@' + liBox.slice(k);
  men.push({ name: name, url: url });
});
const S = st.settings || {};
if (S.person && !handleOf(S.person) && miss.indexOf(S.person) < 0) miss.unshift(S.person);
if (tags.length) liBox = liBox + '\n\n' + esc(tags.join(' '));
a = html.indexOf(open); b = a >= 0 ? html.indexOf('</div>', a + open.length) : -1;
if (a >= 0 && b > a) {
  const extra = '<p style="color:#555">People tagged on LinkedIn: ' + (men.length ? men.map(function (m) { return '<a href="' + esc(m.url) + '">@' + esc(m.name) + '</a>'; }).join(', ') : 'none') + '</p>' +
    (miss.length ? '<p style="color:#b06000">Not tagged automatically: ' + esc(miss.join(', ')) + '. You can add the @tag by editing the post on LinkedIn after it goes live.</p>' : '');
  html = html.slice(0, a) + (tags.length ? '<p style="color:#555">Hashtags (website and LinkedIn): ' + esc(tags.join(' ')) + '</p>' : '') + open + liBox + '</div>' + extra + html.slice(b + 6);
}
return [{ json: { subject: ($('Settings').first().json.test ? '[TEST] ' : '') + j.subject, html: html } }];
