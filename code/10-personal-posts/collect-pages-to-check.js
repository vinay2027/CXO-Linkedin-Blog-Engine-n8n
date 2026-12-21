// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Collect pages to check

function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; return c ? String(c.content || '') : ''; }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON'); return JSON.parse(t.slice(s, e + 1)); }
const clean = function (u) { let s = String(u || '').trim(); if (!/^https?:\/\/[^\s]+$/i.test(s)) return null; s = s.replace(/#.*$/, ''); s = s.replace(/([?&])(utm_[a-z]+|ref)=[^&]*/gi, '$1').replace(/&{2,}/g, '&').replace(/\?&/, '?').replace(/[?&]$/, ''); return s; };
const S = $('Settings').first().json;
const plans = $('Plan web search').all().map(function (i) { return i.json; });
const pages = [], seen = {}, perAuthor = {};
const add = function (o) { const u = clean(o.url); if (!u || seen[u] || /linkedin\.com|lnkd\.in|facebook\.com|instagram\.com|x\.com|twitter\.com/i.test(u)) return; seen[u] = 1; o.url = u; pages.push(o); };
$input.all().forEach(function (it, k) {
  const kind = (plans[k] || {}).kind || 'voice';
  let res = []; try { res = parseJ(answer(it.json)).results || []; } catch (e) { res = []; }
  res.slice(0, 6).forEach(function (w) {
    let who = String(w.author || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (kind === 'person') who = S.person;
    if (kind === 'book') who = S.author || who;
    if (!who) return;
    if (kind === 'voice') { const key = who.toLowerCase(); if (key === S.person.toLowerCase() || perAuthor[key]) return; perAuthor[key] = 1; }
    const dt = w.published ? new Date(w.published) : null;
    add({ url: w.url, title: w.title || '', author_name: who, published_at: (dt && !isNaN(dt)) ? dt.toISOString() : null, kind: kind, found_via: 'personal' });
  });
});
S.links.forEach(function (u) { add({ url: u, title: '', author_name: '', published_at: null, kind: 'reference', found_via: 'author' }); });
if (!pages.length) return [{ json: { url: null } }];
return pages.slice(0, 16).map(function (p) { return { json: p }; });
