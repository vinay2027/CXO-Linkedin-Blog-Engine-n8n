// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Check links and authors

const pages = $('Collect pages to check').all().map(function (i) { return i.json; });
const res = $input.all().map(function (i) { return i.json || {}; });
const dec = function (s) { return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&#8217;|&rsquo;/g, "'").replace(/&quot;|&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&#8211;|&#8212;|&ndash;|&mdash;/g, '-').replace(/&[a-z#0-9]+;/gi, ' '); };
const hostOf = function (u) { const m = String(u || '').match(/^https?:\/\/([^\/?#:]+)/i); return m ? m[1].toLowerCase().replace(/^www\./, '') : 'unknown site'; };
const out = [];
pages.forEach(function (p, k) {
  if (!p.url) return;
  const r = res[k] || {};
  const status = Number(r.statusCode || 0);
  const html = String(r.body || r.data || '');
  const main = (html.match(/<article[\s\S]*?<\/article>/i) || html.match(/<main[\s\S]*?<\/main>/i) || [html])[0];
  const text = dec(main.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<nav[\s\S]*?<\/nav>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  let author = p.author_name;
  if (p.kind === 'reference') {
    const m = html.match(/<meta[^>]+name=["']author["'][^>]+content=["']([^"']+)/i) || html.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)/i);
    author = m ? dec(m[1]).trim() : hostOf(p.url);
  }
  let title = p.title;
  if (!title) { const t = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)/i) || html.match(/<title[^>]*>([^<]+)/i); title = t ? dec(t[1]).trim() : p.url; }
  const last = String(p.author_name || '').trim().split(/\s+/).pop().toLowerCase();
  const authorOn = p.kind === 'reference' ? null : (last.length > 1 && html.toLowerCase().indexOf(last) >= 0);
  const ok = status >= 200 && status < 300 && text.length > 400 && (p.kind === 'reference' || authorOn === true);
  out.push(Object.assign({}, p, { author_name: author || 'Unknown', title: String(title).slice(0, 300), link_status: status, author_on_page: authorOn, ok: ok, excerpt: text.slice(0, 6000) }));
});
const now = new Date().toISOString();
const rows = out.map(function (c) { return { url: c.url, title: c.title, author_name: c.author_name, published_at: c.published_at, summary: (c.summary || c.excerpt.slice(0, 400)), found_via: c.found_via, source_id: c.source_id, link_status: c.link_status, author_on_page: c.author_on_page, checked_at: now }; });
return [{ json: { rows: rows, checked: out } }];
