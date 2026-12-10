// Workflow: Blog-Engine · 04 Email intake and commands
// Node: List cited pages


const rows = JSON.parse($input.first().json.data || '[]');
const out = rows.filter(function (r) { return r.source_items; }).map(function (r) { const s = r.source_items; return { json: { id: s.id, url: s.url, title: s.title, author: s.author_name, date: String(s.published_at || '').slice(0, 10) } }; });
return out.length ? out : [{ json: { id: null, url: null } }];
