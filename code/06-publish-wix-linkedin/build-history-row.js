// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: Build history row

const A = (JSON.parse($('Get article').first().json.data || '[]'))[0] || {};
const R = $('Read LinkedIn result').first().json;
const first = String(A.linkedin_text || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean)[0] || '';
return [{ json: { row: { title: A.title, url: R.wix_url, published_at: new Date().toISOString(), excerpt: $('Prepare').first().json.excerpt, category: (A.post_type && A.post_type !== 'industry') ? 'Thoughts' : 'Blog Posts', hook: first.replace(/\s*\[\[S:[^\]]+\]\]/g, '').slice(0, 300), origin: 'engine', article_id: A.id, wix_post_id: R.wix_id } } }];
