// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Check links and authors

const S = $('Settings').first().json;
const pages = $('Collect pages to check').all().map(function (i) { return i.json; });
const res = $input.all().map(function (i) { return i.json || {}; });
const dec = function (s) { return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&#8217;|&rsquo;/g, "'").replace(/&quot;|&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&#8211;|&#8212;|&ndash;|&mdash;/g, '-').replace(/&[a-z#0-9]+;/gi, ' '); };
const hostOf = function (u) { const m = String(u || '').match(/^https?:\/\/([^\/?#:]+)/i); return m ? m[1].toLowerCase().replace(/^www\./, '') : 'unknown site'; };
const lastOf = function (n) { return String(n || '').trim().split(/\s+/).pop().toLowerCase().replace(/[^a-z0-9À-ɏ'-]/g, ''); };
const out = [];
pages.forEach(function (p, k) {
  if (!p.url) return;
  const r = res[k] || {};
  const status = Number(r.statusCode || 0);
  const html = String(r.body || r.data || '');
  const low = html.toLowerCase();
  const main = (html.match(/<article[\s\S]*?<\/article>/i) || html.match(/<main[\s\S]*?<\/main>/i) || [html])[0];
  const text = dec(main.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<nav[\s\S]*?<\/nav>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  let author = p.author_name, title = p.title;
  if (!title) { const t = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i) || html.match(/<title[^>]*>([^<]+)/i); title = t ? dec(t[1]).trim() : p.url; }
  if (p.kind === 'reference') { const m = html.match(/<meta[^>]+name=["']author["'][^>]+content=["']([^"']+)/i) || html.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)/i); author = m ? dec(m[1]).trim() : hostOf(p.url); }
  let check = null;
  if (p.kind === 'voice' || p.kind === 'person') { const l = lastOf(author); check = l.length > 1 && low.indexOf(l) >= 0; }
  if (p.kind === 'book') { const words = String(S.book).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 3; }).slice(0, 3); const l = lastOf(S.author || author); check = words.length > 0 && words.every(function (w) { return low.indexOf(w) >= 0; }) && (!l || low.indexOf(l) >= 0); }
  const ok = status >= 200 && status < 300 && text.length > 300 && (p.kind === 'reference' || check === true);
  out.push(Object.assign({}, p, { author_name: author || 'Unknown', title: String(title).slice(0, 300), link_status: status, author_on_page: check, ok: ok, excerpt: text.slice(0, 6000) }));
});
const now = new Date().toISOString();
const rows = out.map(function (c) { return { url: c.url, title: c.title, author_name: c.author_name, published_at: c.published_at, summary: c.excerpt.slice(0, 400), found_via: c.found_via, source_id: null, link_status: c.link_status, author_on_page: c.author_on_page, checked_at: now }; });
return [{ json: { rows: rows, checked: out } }];
