// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Collect pages to check

function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; return c ? String(c.content || '') : ''; }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*`{3}(?:json)?/i, '').replace(/`{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON'); return JSON.parse(t.slice(s, e + 1)); }
const hostOf = function (u) { const m = String(u || '').match(/^https?:\/\/([^\/?#:]+)/i); return m ? m[1].toLowerCase().replace(/^www\./, '') : ''; };
const person = function (n) { return String(n || '').replace(/\s*\([^)]*\)\s*$/, '').trim(); };
const clean = function (u) { let s = String(u || '').trim(); if (!/^https?:\/\/[^\s]+$/i.test(s)) return null; s = s.replace(/#.*$/, ''); s = s.replace(/([?&])(utm_[a-z]+|ref)=[^&]*/gi, '$1').replace(/&{2,}/g, '&').replace(/\?&/, '?').replace(/[?&]$/, ''); return s; };
const st = $('Settings').first().json;
const P = function (n) { return JSON.parse($(n).first().json.data || '[]'); };
const posts = P('Get posts (last 14 days)'), refs = P('Get unused references'), sources = P('Get sources');
const byFeedHost = function (u) { const h = hostOf(u); if (!h) return null; return sources.find(function (s) { return s.rss_url && hostOf(s.rss_url) === h; }) || null; };
let web = []; $input.all().forEach(function (it) { try { web = web.concat(parseJ(answer(it.json)).results || []); } catch (e) { } });
const pages = [], seen = {};
const add = function (o) { const u = clean(o.url); if (!u || seen[u]) return; seen[u] = 1; o.url = u; pages.push(o); };
posts.forEach(function (p) { let author = person(p.author_name), sid = p.source_id; const s = (p.found_via === 'rss') ? byFeedHost(p.url) : null; if (s) { sid = s.id; author = person(s.name); } add({ url: p.url, title: p.title, author_name: author, published_at: p.published_at, summary: p.summary || '', source_id: sid, found_via: p.found_via || 'rss', kind: 'voice' }); });
web.slice(0, 40).forEach(function (w) {
  const s = sources.find(function (s) { return person(s.name).toLowerCase() === person(w.author).toLowerCase(); });
  if (!s) return;
  const dt = w.published ? new Date(w.published) : null;
  if (dt && !isNaN(dt) && dt < new Date(st.since.slice(0, 10) + 'T00:00:00Z')) return;
  add({ url: w.url, title: w.title || '', author_name: person(s.name), published_at: (dt && !isNaN(dt)) ? dt.toISOString() : null, summary: '', source_id: s.id, found_via: 'web', kind: 'voice' });
});
refs.forEach(function (r) { add({ url: r.url, title: '', author_name: '', published_at: null, summary: r.note || '', source_id: null, found_via: 'author', kind: 'reference', ref_id: r.id }); });
if (!pages.length) return [{ json: { url: null } }];
return pages.slice(0, 50).map(function (p) { return { json: p }; });
