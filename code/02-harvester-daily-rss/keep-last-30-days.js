// Workflow: Blog-Engine · 02 Harvester (daily RSS)
// Node: Keep last 30 days

// Keeps posts from the last 30 days and tags each with the person who wrote it.
const feeds = $('Get sources with a feed').all().map(i => i.json);
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const byHost = new Map(feeds.map(f => [host(f.rss_url), f]));
const cutoff = Date.now() - 30 * 86400000;
const clean = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const squash = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
const rows = new Map();
for (const it of $input.all()) {
  const j = it.json || {};
  if (!j.link || !j.title) continue;
  const feed = byHost.get(host(j.link)) || {};
  const when = Date.parse(j.isoDate || j.pubDate || '');
  if (!when || when < cutoff) continue;
  const owner = String(feed.name || '').replace(/ \(Substack\)$/, '');
  let author = clean(j.creator || j['dc:creator'] || j.author);
  // Feeds sometimes give a user name (janedoe) instead of the real name.
  if (!author || (owner && squash(author) === squash(owner))) author = owner || author;
  if (!author) continue;
  rows.set(j.link.split('?')[0], { url: j.link.split('?')[0], title: clean(j.title).slice(0, 400), author_name: author, source_id: feed.id || null, published_at: new Date(when).toISOString(), summary: clean(j.contentSnippet || j.content || j.summary).slice(0, 1500), found_via: 'rss' });
}
return [{ json: { rows: [...rows.values()], count: rows.size } }];
